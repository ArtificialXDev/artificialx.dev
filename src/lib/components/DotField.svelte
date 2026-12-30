<script lang="ts">
	import { engine } from '$lib/engine';

	let canvas = $state<HTMLCanvasElement | undefined>(undefined);

	$effect(() => {
		const cv = canvas;
		if (!cv) return;
		const g = cv.getContext('2d');
		if (!g) return;
		let dw = 0;
		let dh = 0;
		let k = 1;
		const size = () => {
			const r = cv.getBoundingClientRect();
			k = Math.min(window.devicePixelRatio || 1, 1.5);
			dw = Math.round(r.width);
			dh = Math.round(r.height);
			if (cv.width !== Math.round(dw * k)) {
				cv.width = Math.round(dw * k);
				cv.height = Math.round(dh * k);
			}
			g.setTransform(k, 0, 0, k, 0, 0);
		};
		const draw = (t: number) => {
			g.clearRect(0, 0, dw, dh);
			const step = 24;
			for (let y = step * 0.6; y < dh; y += step) {
				for (let x = step * 0.6; x < dw; x += step) {
					const v = Math.sin(x * 0.018 + y * 0.026 + t * 1.4) * 0.5 + 0.5;
					const w = Math.sin(x * 0.008 - y * 0.012 - t * 0.6 + 1.7) * 0.5 + 0.5;
					const rr = 1 + v * 2.6 + w * 1.4;
					g.beginPath();
					g.arc(x, y, rr, 0, Math.PI * 2);
					g.fillStyle = `rgba(108,155,255,${(0.18 + v * 0.55).toFixed(3)})`;
					g.fill();
				}
			}
		};
		size();
		window.addEventListener('resize', size, { passive: true });
		if (engine.reduce) {
			draw(0);
			return () => window.removeEventListener('resize', size);
		}
		let vis = true;
		let io: IntersectionObserver | undefined;
		if ('IntersectionObserver' in window) {
			io = new IntersectionObserver((es) => (vis = es[0].isIntersecting), { threshold: 0.01 });
			io.observe(cv);
		}
		const off = engine.tick((now) => {
			if (vis) draw(now / 1000);
		});
		return () => {
			window.removeEventListener('resize', size);
			io?.disconnect();
			off();
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>
