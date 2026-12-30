import { browser } from '$app/environment';

export type Tick = (now: number, dt: number) => void;

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ek = (dt: number, tau: number) => 1 - Math.exp(-dt / tau);
export const fmtInt = (n: number) => Math.round(n).toLocaleString('en-US');
export const pad2 = (n: number) => String(n).padStart(2, '0');

const tickers = new Set<Tick>();
let inertia = false;
let st = 0;
let sc = 0;
let wrote = 0;
let animating = false;
let splashing = false;
let last = 0;

function frame(now: number) {
	const dt = Math.min(64, Math.max(1, now - last));
	last = now;
	if (inertia && !splashing) {
		const wy = window.scrollY;
		if (Math.abs(wy - wrote) > 2) {
			st = sc = wrote = wy;
			animating = false;
		}
		sc = lerp(sc, st, ek(dt, 105));
		if (Math.abs(st - sc) < 0.1) {
			sc = st;
			animating = false;
		}
		if (Math.abs(wy - sc) > 0.35) {
			window.scrollTo(0, sc);
			wrote = sc;
		}
	}
	for (const fn of tickers) fn(now, dt);
	requestAnimationFrame(frame);
}

export const engine = {
	reduce: false,
	fine: false,
	ptr: { x: 0, y: 0, type: 'mouse' },
	tick(fn: Tick) {
		tickers.add(fn);
		return () => {
			tickers.delete(fn);
		};
	},
	setSplash(active: boolean) {
		splashing = active;
		if (active) {
			st = sc = wrote = window.scrollY;
		}
	},
	maxY() {
		return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
	},
	scrollToY(y: number, instant = false) {
		if (splashing) return;
		const yy = clamp(y, 0, this.maxY());
		if (inertia && !instant) {
			sc = wrote = window.scrollY;
			st = yy;
			animating = true;
		} else {
			window.scrollTo({ top: yy, behavior: this.reduce || instant ? 'auto' : 'smooth' });
		}
	},
	goTo(el: HTMLElement | null) {
		if (!el) return;
		const bar = document.getElementById('bar');
		const raw =
			el.id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - (bar ? bar.offsetHeight : 0);
		this.scrollToY(raw);
	}
};

if (browser) {
	engine.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	engine.fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	engine.ptr.type = engine.fine ? 'mouse' : 'touch';
	engine.ptr.x = window.innerWidth / 2;
	engine.ptr.y = window.innerHeight / 2;
	window.addEventListener(
		'pointermove',
		(e) => {
			engine.ptr.x = e.clientX;
			engine.ptr.y = e.clientY;
			engine.ptr.type = e.pointerType || 'mouse';
		},
		{ passive: true }
	);
	if (!engine.reduce && engine.fine) {
		inertia = true;
		window.addEventListener(
			'wheel',
			(e) => {
				if (e.ctrlKey) return;
				if (splashing) {
					e.preventDefault();
					return;
				}
				e.preventDefault();
				const mult = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
				st = clamp(st + e.deltaY * mult, 0, engine.maxY());
			},
			{ passive: false }
		);
	}
	last = performance.now();
	requestAnimationFrame(frame);
}
