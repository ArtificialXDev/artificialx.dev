<script lang="ts">
	import { onMount } from 'svelte';
	import { engine, fmtInt } from '$lib/engine';

	let { to, dec = 0 }: { to: number; dec?: number } = $props();
	let el: HTMLSpanElement;
	let shown = $state('');
	let cur = 0;
	let started = false;
	let lastTo = 0;
	let off: (() => void) | undefined;

	const fmt = (v: number) => (dec ? v.toFixed(dec) : fmtInt(v));

	function animate(target: number, from: number) {
		off?.();
		off = undefined;
		if (engine.reduce) {
			cur = target;
			shown = fmt(target);
			return;
		}
		const t0 = performance.now() + 100;
		const dur = 1400;
		off = engine.tick((now) => {
			const p = Math.min(1, Math.max(0, (now - t0) / dur));
			const e = p >= 1 ? 1 : 1 - Math.pow(2, -10 * p);
			cur = from + (target - from) * e;
			shown = fmt(cur);
			if (p >= 1) {
				cur = target;
				shown = fmt(target);
				off?.();
				off = undefined;
			}
		});
	}

	$effect.pre(() => {
		if (!started) {
			cur = to;
			shown = fmt(to);
		}
	});

	$effect(() => {
		const target = to;
		if (!started) {
			lastTo = target;
			return;
		}
		if (target === lastTo) return;
		lastTo = target;
		animate(target, cur);
	});

	onMount(() => {
		if (engine.reduce) {
			started = true;
			lastTo = to;
			cur = to;
			shown = fmt(to);
			return;
		}
		let io: IntersectionObserver | undefined;
		const start = () => {
			started = true;
			lastTo = to;
			animate(to, 0);
		};
		if ('IntersectionObserver' in window && el) {
			io = new IntersectionObserver(
				(es) => {
					if (es[0].isIntersecting) {
						io?.disconnect();
						start();
					}
				},
				{ threshold: 0.3 }
			);
			io.observe(el);
		} else start();
		return () => {
			io?.disconnect();
			off?.();
		};
	});
</script>

<span bind:this={el}>{shown}</span>
