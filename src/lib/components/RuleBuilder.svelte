<script lang="ts">
	import { engine, clamp } from '$lib/engine';

	const hashSeed = (s: string) => {
		let h = 2166136261;
		for (let i = 0; i < s.length; i++) {
			h ^= s.charCodeAt(i);
			h = Math.imul(h, 16777619);
		}
		return h >>> 0;
	};
	const rng = (seed: number) => {
		let s = seed >>> 0;
		return () => {
			s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
			return s / 4294967296;
		};
	};

	const INDS = ['RSI (14)', 'EMA cross', 'MACD histogram', 'Bollinger z-score', 'Volume spike'];
	const CMPS = [
		{ v: 'below', l: 'below' },
		{ v: 'above', l: 'above' },
		{ v: 'crossup', l: 'crosses above' },
		{ v: 'crossdown', l: 'crosses below' }
	];
	const THRS = ['30', '70', '0', '2', '1.5'];

	let ind = $state(INDS[0]);
	let cmp = $state('below');
	let thr = $state('30');
	let cv = $state<HTMLCanvasElement | undefined>(undefined);
	let rule = $state('');

	function draw() {
		const c = cv;
		if (!c) return;
		const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
		const w = c.clientWidth || 420;
		const h = c.clientHeight || 220;
		c.width = Math.round(w * dpr);
		c.height = Math.round(h * dpr);
		const g = c.getContext('2d');
		if (!g) return;
		g.setTransform(dpr, 0, 0, dpr, 0, 0);
		g.clearRect(0, 0, w, h);
		const key = ind + '|' + cmp + '|' + thr;
		const r = rng(hashSeed(key));
		const n = 72;
		const vals: number[] = [];
		let v = 50;
		for (let i = 0; i < n; i++) {
			v += (r() - 0.48) * 9 + Math.sin(i * 0.22 + key.length) * 1.4;
			v = clamp(v, 12, 88);
			vals.push(v);
		}
		const padX = 14;
		const padY = 16;
		const gw = w - padX * 2;
		const gh = h - padY * 2;
		g.strokeStyle = 'rgba(255,255,255,.08)';
		g.lineWidth = 1;
		for (let i = 0; i <= 4; i++) {
			const y = padY + (gh * i) / 4;
			g.beginPath();
			g.moveTo(padX, y);
			g.lineTo(w - padX, y);
			g.stroke();
		}
		const px = (i: number) => padX + (gw * i) / (n - 1);
		const py = (val: number) => padY + gh * (1 - val / 100);
		g.strokeStyle = '#6C9BFF';
		g.lineWidth = 2;
		g.beginPath();
		vals.forEach((val, i) => {
			if (i === 0) g.moveTo(px(i), py(val));
			else g.lineTo(px(i), py(val));
		});
		g.stroke();
		let sig = -1;
		const thrV = parseFloat(thr);
		const above = cmp === 'above' || cmp === 'crossup';
		for (let i = 1; i < n; i++) {
			const hit =
				cmp === 'crossup'
					? vals[i - 1] <= thrV && vals[i] > thrV
					: cmp === 'crossdown'
						? vals[i - 1] >= thrV && vals[i] < thrV
						: above
							? vals[i] > thrV
							: vals[i] < thrV;
			if (hit) {
				sig = i;
				break;
			}
		}
		if (sig >= 0) {
			g.fillStyle = '#C3D4FF';
			g.beginPath();
			g.arc(px(sig), py(vals[sig]), 5, 0, Math.PI * 2);
			g.fill();
			g.strokeStyle = 'rgba(195,212,255,.5)';
			g.setLineDash([4, 4]);
			g.beginPath();
			g.moveTo(px(sig), padY);
			g.lineTo(px(sig), h - padY);
			g.stroke();
			g.setLineDash([]);
			g.fillStyle = '#C3D4FF';
			g.font = '11px "JetBrains Mono", monospace';
			g.fillText('signal at bar ' + sig, Math.min(px(sig) + 8, w - 104), padY + 12);
		}
		rule =
			'Rule: ' +
			ind +
			' ' +
			(CMPS.find((x) => x.v === cmp)?.l ?? cmp) +
			' ' +
			thr +
			(sig >= 0 ? '  -> signal at bar ' + sig : '  -> no signal');
	}

	$effect(() => {
		void ind;
		void cmp;
		void thr;
		if (!cv) return;
		draw();
		const onResize = () => draw();
		window.addEventListener('resize', onResize, { passive: true });
		void engine.reduce;
		return () => window.removeEventListener('resize', onResize);
	});
</script>

<div class="demo">
	<div class="demo-bar">
		<span class="demo-title">Rule builder</span><span class="demo-note">Illustrative. Nothing is traded.</span>
	</div>
	<div class="demo-body">
		<div class="rb" id="rb-demo">
			<div class="rb-f">
				<label
					>Indicator
					<select id="rb-ind" bind:value={ind}>
						{#each INDS as o (o)}<option>{o}</option>{/each}
					</select>
				</label>
				<label
					>Comparison
					<select id="rb-cmp" bind:value={cmp}>
						{#each CMPS as o (o.v)}<option value={o.v}>{o.l}</option>{/each}
					</select>
				</label>
				<label
					>Threshold
					<select id="rb-thr" bind:value={thr}>
						{#each THRS as o (o)}<option>{o}</option>{/each}
					</select>
				</label>
				<button class="dbtn primary" id="rb-go" type="button" onclick={draw}>Simulate</button>
			</div>
			<div>
				<canvas class="rb-canvas" id="rb-canvas" aria-label="Illustrative simulated price line" bind:this={cv}
				></canvas>
				<p class="rb-rule" id="rb-rule">{rule}</p>
				<p class="rb-note">
					Illustrative only: a deterministic drawing from the choices above. Nothing here is a backtest result and
					nothing is traded.
				</p>
			</div>
		</div>
	</div>
</div>
