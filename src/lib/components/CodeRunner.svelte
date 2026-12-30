<script lang="ts">
	import { onMount } from 'svelte';
	import { CODE_SAMPLE, PIPELINE } from '$lib/data';
	import { engine, pad2 } from '$lib/engine';
	import manifest from '$lib/wasm-manifest.json';
	import Icon from './Icon.svelte';

	type Example = { id: string; title: string; source: string; stdout: string; wasmFile: string; ms: number };
	const EXAMPLES: Example[] = (manifest as Example[]).map((e) => ({
		...e,
		source: e.id === 'order-total' ? CODE_SAMPLE : e.source
	}));

	const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	const re =
		/(\/\/[^\n]*)|("[^"]*")|\b(class|new|get|return|const|let|fn|if|else|for|try|catch|throw|as|self|void|while|async|await|typeof)\b|\b(f64|string|any|Map|Math|Error|Order|Point|TOON|memory)\b|\b(\d+(?:\.\d+)?)\b/g;
	function highlight(src: string) {
		let out = '';
		let last = 0;
		let m: RegExpExecArray | null;
		re.lastIndex = 0;
		while ((m = re.exec(src))) {
			if (m.index > last) out += esc(src.slice(last, m.index));
			const cls = m[1] ? 'tk-c' : m[2] ? 'tk-s' : m[3] ? 'tk-k' : m[4] ? 'tk-t' : 'tk-n';
			out += '<span class="' + cls + '">' + esc(m[0]) + '</span>';
			last = re.lastIndex;
		}
		if (last < src.length) out += esc(src.slice(last));
		return out + '\n';
	}

	let curIdx = $state(Math.max(0, EXAMPLES.findIndex((e) => e.id === 'order-total')));
	let out = $state('');
	let outErr = $state(false);
	let wait = $state(true);
	let busy = $state(false);
	let status = $state('');
	let stage = $state(0);
	let pipeVis = true;
	let lastSwap = 0;
	let runner: any = null;
	const cache = new Map<string, ArrayBuffer>();

	const cur = $derived(EXAMPLES[curIdx]);
	const codeHtml = $derived(highlight(cur.source));

	async function loadRunner() {
		if (!runner) {
			runner = await import(/* @vite-ignore */ '/wasm/tandem-wasm.js');
		}
		return runner;
	}

	async function run() {
		if (busy) return;
		const ex = cur;
		busy = true;
		outErr = false;
		out = '';
		wait = false;
		status = `Fetching ${ex.wasmFile}`;
		const t0 = performance.now();
		try {
			const m = await loadRunner();
			let buf = cache.get(ex.wasmFile);
			if (!buf) {
				const res = await fetch('/wasm/' + ex.wasmFile);
				if (!res.ok) throw new Error(`Could not load ${ex.wasmFile} (HTTP ${res.status})`);
				buf = await res.arrayBuffer();
				cache.set(ex.wasmFile, buf);
			}
			const fetched = Math.round(performance.now() - t0);
			await m.runTandemWasm(buf, {
				onOutput: (t: string) => {
					out += t;
				}
			});
			const total = Math.round(performance.now() - t0);
			status = `${ex.wasmFile} ran in ${total} ms, ${fetched} ms of it to fetch`;
		} catch (e: any) {
			outErr = true;
			const prev = e?.output || '';
			out = prev + (e?.message ? (prev ? '\n' : '') + e.message : String(e));
			status = `${ex.wasmFile} failed`;
		}
		busy = false;
	}

	function pick(i: number) {
		if (busy) return;
		curIdx = i;
		out = '';
		outErr = false;
		wait = true;
		status = '';
	}
	function reset() {
		if (busy) return;
		out = '';
		outErr = false;
		wait = true;
		status = '';
	}

	function setStage(i: number) {
		stage = (i + PIPELINE.length) % PIPELINE.length;
	}

	onMount(() => {
		let io: IntersectionObserver | undefined;
		if ('IntersectionObserver' in window) {
			const pipeEl = document.querySelector('.pipe');
			if (pipeEl) {
				io = new IntersectionObserver(
					(es) => {
						pipeVis = es[0].isIntersecting;
					},
					{ threshold: 0.2 }
				);
				io.observe(pipeEl);
			}
		}
		const off = engine.tick((now) => {
			if (!engine.reduce && pipeVis && now - lastSwap >= 1400) {
				lastSwap = now;
				setStage(stage + 1);
			}
		});
		return () => {
			io?.disconnect();
			off();
		};
	});
</script>

<div class="ex-pick" role="group" aria-label="Tandem examples">
	{#each EXAMPLES as ex, i (ex.id)}
		<button
			class="fchip"
			type="button"
			data-ex={ex.id}
			aria-pressed={curIdx === i}
			onclick={() => pick(i)}>{ex.title}</button
		>
	{/each}
</div>
<div class="runner" id="runner">
	<div class="runner-bar">
		<span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="code-file"
			>{cur.wasmFile.replace('.wasm', '.tdm')}</span
		><span class="demo-note">wasm32-wasip1 · 1.1 MB, loaded on Run</span>
	</div>
	<pre class="code" id="code" tabindex="0" aria-label="Tandem program source"><code>{@html codeHtml}</code></pre>
	<div class="runner-out">
		<span class="o-lbl">Output</span><span
			class="o-line"
			class:wait={wait && !out}
			class:err={outErr}
			id="code-out"
			aria-live="polite">{out || (wait ? 'No output yet' : '')}</span
		>
	</div>
</div>
<div class="run-actions">
	<button class="dbtn primary" id="run-code" type="button" onclick={run} disabled={busy}
		><Icon name="play" />{busy ? 'Running' : 'Run'}</button
	>
	<button class="dbtn" id="reset-code" type="button" onclick={reset}><Icon name="refresh" />Reset</button>
</div>
<p class="run-status" id="run-status" aria-live="polite">{status}</p>
<h3
	class="eco-head"
	style="margin-top:34px;display:flex;align-items:baseline;gap:14px;font-size:1.3rem;font-weight:760"
	>From source to binary</h3>
<div class="pipe" role="group" aria-label="Compiler pipeline">
	{#each PIPELINE as p, i (p.title)}
		<button
			class="pipe-stage"
			class:on={stage === i}
			type="button"
			aria-pressed={stage === i}
			data-title={p.title}
			data-desc={p.desc}
			onclick={() => {
				setStage(i);
				lastSwap = performance.now();
			}}
		>
			<Icon name={p.icon} /><b>{p.title}</b><em>{pad2(i + 1)}</em>
		</button>
	{/each}
</div>
<p class="pipe-desc" aria-live="polite">{PIPELINE[stage].title}: {PIPELINE[stage].desc}</p>
