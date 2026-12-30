// tandem-wasm.js -- run a compiled Tandem wasm32-wasip1 module in a browser
// or Node. Self-contained ES module, no dependencies.
//
//   import { runTandemWasm } from './tandem-wasm.js';
//   const text = await runTandemWasm('./hello.wasm');
//
// The module imports wasi_snapshot_preview1 (fd_write for stdout/stderr,
// proc_exit, clock_time_get, random_get, args_*, environ_*, a few fd_ calls)
// and a small `tandem` host module (coroutines, sleep, fetch bridge).
//
// Coroutines need WebAssembly JSPI (Chrome 137+, Node 26+). When JSPI is
// absent, a synchronous trampoline still runs programs that never suspend
// (no generators, no async/await, no timer); those fail with a clear message.
// All the modules shipped in this handoff except async examples are of the
// synchronous kind.

const ERRNO_SUCCESS = 0;
const ERRNO_BADF = 8;
const ERRNO_NOSYS = 52;
const ERRNO_ESPIPE = 70;

export class TandemWasmExit extends Error {
  constructor(code) {
    super(`exit ${code}`);
    this.code = code;
  }
}

class NeedsJspiError extends Error {
  constructor(reason) {
    super(reason || 'this program suspends and needs WebAssembly JSPI');
  }
}

export function hasJspi() {
  return typeof WebAssembly.Suspending === 'function' &&
         typeof WebAssembly.promising === 'function';
}

async function loadBytes(source, fetchImpl) {
  if (typeof source === 'string' || (typeof URL !== 'undefined' && source instanceof URL)) {
    const res = await fetchImpl(String(source));
    if (!res.ok) throw new Error(`tandem-wasm: could not load ${source}: HTTP ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
  }
  if (typeof Response !== 'undefined' && source instanceof Response) {
    if (!source.ok) throw new Error(`tandem-wasm: could not load module: HTTP ${source.status}`);
    return new Uint8Array(await source.arrayBuffer());
  }
  if (source instanceof ArrayBuffer) return new Uint8Array(source.slice(0));
  if (ArrayBuffer.isView(source)) {
    return new Uint8Array(source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength));
  }
  throw new TypeError('tandem-wasm: expected a URL, Response, ArrayBuffer or typed array');
}

function wasiImpl(state, decoder) {
  const mem = () => new DataView(state.instance.exports.memory.buffer);
  const bytesAt = (ptr, len) =>
    new Uint8Array(state.instance.exports.memory.buffer, ptr, len);
  const writeBytes = (ptr, bytes) =>
    new Uint8Array(state.instance.exports.memory.buffer, ptr, bytes.length).set(bytes);

  const impl = {
    fd_write(fd, iovsPtr, iovsLen, nwrittenPtr) {
      const view = mem();
      let written = 0;
      const chunks = [];
      for (let i = 0; i < iovsLen; i++) {
        const buf = view.getUint32(iovsPtr + i * 8, true);
        const len = view.getUint32(iovsPtr + i * 8 + 4, true);
        chunks.push(bytesAt(buf, len));
        written += len;
      }
      const all = new Uint8Array(written);
      let at = 0;
      for (const c of chunks) { all.set(c, at); at += c.length; }
      if (fd === 1 || fd === 2) state.emit(decoder.decode(all), fd === 2);
      view.setUint32(nwrittenPtr, written, true);
      return ERRNO_SUCCESS;
    },
    fd_read(fd, iovsPtr, iovsLen, nreadPtr) {
      mem().setUint32(nreadPtr, 0, true);
      return ERRNO_SUCCESS;
    },
    fd_close() { return ERRNO_SUCCESS; },
    fd_seek() { return ERRNO_ESPIPE; },
    fd_fdstat_get(fd, buf) {
      const view = mem();
      for (let i = 0; i < 24; i++) view.setUint8(buf + i, 0);
      if (fd <= 2) view.setUint8(buf, 2); // character device: isatty() true
      view.setBigUint64(buf + 8, 0xffffffffffffffffn, true);
      view.setBigUint64(buf + 16, 0xffffffffffffffffn, true);
      return ERRNO_SUCCESS;
    },
    fd_fdstat_set_flags() { return ERRNO_SUCCESS; },
    fd_sync() { return ERRNO_SUCCESS; },
    args_sizes_get(argcPtr, bufSizePtr) {
      const view = mem();
      const enc = new TextEncoder();
      let bytes = 0;
      for (const a of state.args) bytes += enc.encode(a).length + 1;
      view.setUint32(argcPtr, state.args.length, true);
      view.setUint32(bufSizePtr, bytes, true);
      return ERRNO_SUCCESS;
    },
    args_get(argvPtr, bufPtr) {
      const view = mem();
      const enc = new TextEncoder();
      let at = bufPtr;
      for (let i = 0; i < state.args.length; i++) {
        const b = enc.encode(state.args[i]);
        view.setUint32(argvPtr + i * 4, at, true);
        writeBytes(at, b);
        at += b.length;
        writeBytes(at, new Uint8Array([0]));
        at += 1;
      }
      return ERRNO_SUCCESS;
    },
    environ_sizes_get(countPtr, bufSizePtr) {
      const view = mem();
      view.setUint32(countPtr, 0, true);
      view.setUint32(bufSizePtr, 0, true);
      return ERRNO_SUCCESS;
    },
    environ_get() { return ERRNO_SUCCESS; },
    clock_time_get(id, precision, outPtr) {
      mem().setBigUint64(outPtr, BigInt(Date.now()) * 1000000n, true);
      return ERRNO_SUCCESS;
    },
    random_get(bufPtr, len) {
      crypto.getRandomValues(bytesAt(bufPtr, len));
      return ERRNO_SUCCESS;
    },
    sched_yield() { return ERRNO_SUCCESS; },
    poll_oneoff() { return ERRNO_NOSYS; },
    proc_exit(code) { throw new TandemWasmExit(code); },
    fd_prestat_get() { return ERRNO_BADF; },
  };
  return new Proxy(impl, {
    get(target, name) {
      return name in target ? target[name] : () => ERRNO_NOSYS;
    },
  });
}

function makeFetchBridge(state, decoder, encoder) {
  const mem = () => new DataView(state.instance.exports.memory.buffer);
  const bytesAt = (ptr, len) =>
    new Uint8Array(state.instance.exports.memory.buffer, ptr, len);
  const streams = new Map();
  let nextStream = 1;
  return {
    tandem_wasm_fetch: async (methodPtr, methodLen, urlPtr, urlLen, bodyPtr, bodyLen) => {
      const method = decoder.decode(bytesAt(methodPtr, methodLen));
      const rawUrl = decoder.decode(bytesAt(urlPtr, urlLen));
      const body = bodyLen > 0 ? decoder.decode(bytesAt(bodyPtr, bodyLen)) : undefined;
      let status = 0, statusText = '', text = '', error = '';
      try {
        const url = new URL(rawUrl, state.origin).toString();
        const res = await state.fetch(url, { method, body });
        status = res.status;
        statusText = res.statusText || '';
        text = await res.text();
      } catch (e) {
        error = (e && e.message) ? e.message : String(e);
      }
      const bodyBytes = encoder.encode(text);
      const errBytes = encoder.encode(error);
      const textBytes = encoder.encode(statusText);
      const total = 16 + bodyBytes.length + errBytes.length + textBytes.length;
      const ptr = state.instance.exports.tandem_wasm_fetch_alloc(total);
      if (!ptr) return 0;
      const view = mem();
      view.setInt32(ptr, status, true);
      view.setInt32(ptr + 4, bodyBytes.length, true);
      view.setInt32(ptr + 8, errBytes.length, true);
      view.setInt32(ptr + 12, textBytes.length, true);
      const out = new Uint8Array(state.instance.exports.memory.buffer, ptr + 16, total - 16);
      out.set(bodyBytes, 0);
      out.set(errBytes, bodyBytes.length);
      out.set(textBytes, bodyBytes.length + errBytes.length);
      return ptr;
    },
    tandem_wasm_fetch_open: async (methodPtr, methodLen, urlPtr, urlLen, bodyPtr, bodyLen) => {
      const method = decoder.decode(bytesAt(methodPtr, methodLen));
      const rawUrl = decoder.decode(bytesAt(urlPtr, urlLen));
      const body = bodyLen > 0 ? decoder.decode(bytesAt(bodyPtr, bodyLen)) : undefined;
      let status = 0, statusText = '', error = '', handle = 0;
      try {
        const url = new URL(rawUrl, state.origin).toString();
        const res = await state.fetch(url, { method, body });
        status = res.status;
        statusText = res.statusText || '';
        handle = nextStream++;
        streams.set(handle, {
          reader: res.body ? res.body.getReader() : null,
          decoder: new TextDecoder(),
        });
      } catch (e) {
        error = (e && e.message) ? e.message : String(e);
      }
      const errBytes = encoder.encode(error);
      const textBytes = encoder.encode(statusText);
      const total = 16 + errBytes.length + textBytes.length;
      const ptr = state.instance.exports.tandem_wasm_fetch_alloc(total);
      if (!ptr) return 0;
      const view = mem();
      view.setInt32(ptr, status, true);
      view.setInt32(ptr + 4, handle, true);
      view.setInt32(ptr + 8, errBytes.length, true);
      view.setInt32(ptr + 12, textBytes.length, true);
      const out = new Uint8Array(state.instance.exports.memory.buffer, ptr + 16, total - 16);
      out.set(errBytes, 0);
      out.set(textBytes, errBytes.length);
      return ptr;
    },
    tandem_wasm_fetch_next: async (handle) => {
      const s = streams.get(handle);
      let done = 1, error = '', bytes = new Uint8Array(0);
      if (s) {
        try {
          if (s.reader) {
            const r = await s.reader.read();
            if (r.done) {
              const tail = s.decoder.decode();
              if (tail) bytes = encoder.encode(tail);
              done = 1;
            } else {
              const piece = r.value instanceof Uint8Array ? r.value : new Uint8Array(r.value);
              bytes = encoder.encode(s.decoder.decode(piece, { stream: true }));
              done = 0;
              if (bytes.length === 0) {
                const more = await s.reader.read();
                if (more.done) {
                  bytes = encoder.encode(s.decoder.decode());
                  done = 1;
                } else {
                  const p2 = more.value instanceof Uint8Array ? more.value : new Uint8Array(more.value);
                  bytes = encoder.encode(s.decoder.decode(p2, { stream: true }));
                }
              }
            }
          }
        } catch (e) {
          error = (e && e.message) ? e.message : String(e);
          done = 1;
        }
      } else {
        error = 'stream is closed';
      }
      if (done) streams.delete(handle);
      const errBytes = encoder.encode(error);
      const total = 12 + bytes.length + errBytes.length;
      const ptr = state.instance.exports.tandem_wasm_fetch_alloc(total);
      if (!ptr) return 0;
      const view = mem();
      view.setInt32(ptr, done ? 1 : 0, true);
      view.setInt32(ptr + 4, bytes.length, true);
      view.setInt32(ptr + 8, errBytes.length, true);
      const out = new Uint8Array(state.instance.exports.memory.buffer, ptr + 12, total - 12);
      out.set(bytes, 0);
      out.set(errBytes, bytes.length);
      return ptr;
    },
    tandem_wasm_fetch_close: (handle) => {
      const s = streams.get(handle);
      if (s) {
        streams.delete(handle);
        if (s.reader) s.reader.cancel().catch(() => {});
      }
    },
  };
}

async function instantiateJspi(wasmBytes, state) {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  state.fail = (e) => { if (!state.flowError) state.flowError = e; };
  state.rejectMain = () => {};

  const resumeFlow = (key) => {
    if (state.flowError) return;
    const pending = state.flows.get(key);
    if (pending) {
      state.flows.delete(key);
      pending();
      return;
    }
    if (key === 0 || state.started.has(key)) return;
    state.started.add(key);
    const start = WebAssembly.promising(state.instance.exports.tandem_wasm_coro_start);
    start(key).catch((e) => {
      state.fail(e);
      state.rejectMain(e);
    });
  };

  const bridge = makeFetchBridge(state, decoder, encoder);
  const tandem = {
    tandem_wasm_switch: new WebAssembly.Suspending((from, to) => new Promise((resolve) => {
      state.flows.set(from, resolve);
      resumeFlow(to);
    })),
    tandem_wasm_sleep: new WebAssembly.Suspending(
      (ms) => new Promise((resolve) => setTimeout(resolve, ms))),
    tandem_wasm_fetch: new WebAssembly.Suspending(bridge.tandem_wasm_fetch),
    tandem_wasm_fetch_open: new WebAssembly.Suspending(bridge.tandem_wasm_fetch_open),
    tandem_wasm_fetch_next: new WebAssembly.Suspending(bridge.tandem_wasm_fetch_next),
    tandem_wasm_fetch_close: bridge.tandem_wasm_fetch_close,
  };
  const imports = { wasi_snapshot_preview1: wasiImpl(state, decoder), tandem };
  const { instance } = await WebAssembly.instantiate(wasmBytes, imports);
  state.instance = instance;
}

function instantiateSync(wasmBytes, state) {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const bridge = makeFetchBridge(state, decoder, encoder);
  const tandem = {
    tandem_wasm_switch: (from, to) => {
      if (!to) {
        if (state.syncDepth > 1) throw new NeedsJspiError('a coroutine suspended; this program needs WebAssembly JSPI');
        return;
      }
      if (state.started.has(to)) {
        throw new NeedsJspiError('a flow was resumed; this program needs WebAssembly JSPI');
      }
      state.started.add(to);
      state.syncDepth++;
      if (state.syncDepth > 64) {
        throw new NeedsJspiError('coroutine nesting limit reached without JSPI');
      }
      try {
        state.instance.exports.tandem_wasm_coro_start(to);
      } finally {
        state.syncDepth--;
      }
    },
    tandem_wasm_sleep: () => { throw new NeedsJspiError('timers need WebAssembly JSPI'); },
    tandem_wasm_fetch: () => { throw new NeedsJspiError('http needs WebAssembly JSPI'); },
    tandem_wasm_fetch_open: () => { throw new NeedsJspiError('http needs WebAssembly JSPI'); },
    tandem_wasm_fetch_next: () => { throw new NeedsJspiError('http needs WebAssembly JSPI'); },
    tandem_wasm_fetch_close: () => {},
  };
  const imports = { wasi_snapshot_preview1: wasiImpl(state, decoder), tandem };
  const instance = new WebAssembly.Instance(new WebAssembly.Module(wasmBytes), imports);
  state.instance = instance;
}

/**
 * Run a compiled Tandem wasm32-wasip1 program.
 *
 * @param {string|URL|Response|ArrayBuffer|Uint8Array} source module URL or bytes
 * @param {object} [options]
 * @param {(text: string, isError: boolean) => void} [options.onOutput] called as output arrives
 * @param {string} [options.origin] base for relative http URLs (default: location.origin)
 * @param {string[]} [options.args] program arguments (argv[1..])
 * @param {typeof fetch} [options.fetch] fetch implementation for module and http
 * @param {boolean} [options.jspi] force JSPI (true) or sync trampoline (false); default auto
 * @returns {Promise<string>} combined stdout and stderr text
 */
export async function runTandemWasm(source, options = {}) {
  const fetchImpl = options.fetch || globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new Error('tandem-wasm: no fetch available');
  const bytes = await loadBytes(source, fetchImpl);
  const mode = options.jspi === true ? 'jspi' : options.jspi === false ? 'sync' : 'auto';

  const newState = (out) => ({
    instance: null,
    flows: new Map(),
    started: new Set(),
    flowError: null,
    origin: options.origin ||
      (typeof globalThis.location !== 'undefined' && globalThis.location.origin) ||
      'http://127.0.0.1',
    args: ['tandem', ...(options.args || [])],
    fetch: fetchImpl,
    syncDepth: 0,
    emit(text, isError) {
      out.push(text);
      if (options.onOutput) options.onOutput(text, isError);
    },
  });

  const runSync = (out) => {
    const state = newState(out);
    instantiateSync(bytes, state);
    let exitCode = 0;
    try {
      state.instance.exports._start();
    } catch (e) {
      if (e instanceof TandemWasmExit) exitCode = e.code;
      else throw e;
    }
    return exitCode;
  };

  const runJspi = async (out) => {
    if (!hasJspi()) {
      throw new NeedsJspiError('tandem-wasm: this program suspends and needs WebAssembly JSPI ' +
        '(Chrome 137+ or Node 26+), which this engine does not provide');
    }
    const state = newState(out);
    await instantiateJspi(bytes, state);
    let rejectMain;
    const failed = new Promise((_, reject) => { rejectMain = reject; });
    state.rejectMain = rejectMain;
    let exitCode = 0;
    try {
      const start = WebAssembly.promising(state.instance.exports._start);
      await Promise.race([start(), failed]);
      if (state.flowError) throw state.flowError;
    } catch (e) {
      const error = state.flowError || e;
      if (error instanceof TandemWasmExit) exitCode = error.code;
      else throw error;
    }
    return exitCode;
  };

  let out = [];
  let exitCode = 0;
  try {
    if (mode === 'sync') {
      exitCode = runSync(out);
    } else if (mode === 'jspi') {
      exitCode = await runJspi(out);
    } else {
      try {
        exitCode = runSync(out);
      } catch (e) {
        if (!(e instanceof NeedsJspiError)) throw e;
        if (!hasJspi()) throw e;
        out = [];
        exitCode = await runJspi(out);
      }
    }
  } catch (e) {
    const err = e instanceof Error ? e : new Error(String(e));
    if (!options.allowNonZeroExit) err.output = out.join('');
    throw err;
  }
  const text = out.join('');
  if (exitCode !== 0 && !options.allowNonZeroExit) {
    const err = new Error(`tandem-wasm: program exited with code ${exitCode}`);
    err.exitCode = exitCode;
    err.output = text;
    throw err;
  }
  return text;
}

export default runTandemWasm;
