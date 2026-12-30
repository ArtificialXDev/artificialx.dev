<script lang="ts">
	import { engine, ek, lerp, clamp, pad2 } from '$lib/engine';
	import { reveal } from '$lib/actions';
	import Icon from './Icon.svelte';

	type RegionKey = 'asia' | 'europe' | 'mea' | 'americas' | 'oceania';
	type CityDef = { key: string; name: string; tz: string; lat: number; lon: number; region: RegionKey };

	const CITIES: CityDef[] = [
		{ key: 'karachi', name: 'Karachi', tz: 'Asia/Karachi', lat: 24.86, lon: 67.01, region: 'asia' },
		{ key: 'lahore', name: 'Lahore', tz: 'Asia/Karachi', lat: 31.52, lon: 74.36, region: 'asia' },
		{ key: 'delhi', name: 'Delhi', tz: 'Asia/Kolkata', lat: 28.61, lon: 77.21, region: 'asia' },
		{ key: 'singapore', name: 'Singapore', tz: 'Asia/Singapore', lat: 1.35, lon: 103.82, region: 'asia' },
		{ key: 'beijing', name: 'Beijing', tz: 'Asia/Shanghai', lat: 39.9, lon: 116.4, region: 'asia' },
		{ key: 'tokyo', name: 'Tokyo', tz: 'Asia/Tokyo', lat: 35.68, lon: 139.65, region: 'asia' },
		{ key: 'seoul', name: 'Seoul', tz: 'Asia/Seoul', lat: 37.57, lon: 126.98, region: 'asia' },
		{ key: 'london', name: 'London', tz: 'Europe/London', lat: 51.51, lon: -0.13, region: 'europe' },
		{ key: 'berlin', name: 'Berlin', tz: 'Europe/Berlin', lat: 52.52, lon: 13.41, region: 'europe' },
		{ key: 'paris', name: 'Paris', tz: 'Europe/Paris', lat: 48.86, lon: 2.35, region: 'europe' },
		{ key: 'moscow', name: 'Moscow', tz: 'Europe/Moscow', lat: 55.76, lon: 37.62, region: 'europe' },
		{ key: 'istanbul', name: 'Istanbul', tz: 'Europe/Istanbul', lat: 41.01, lon: 28.98, region: 'mea' },
		{ key: 'dubai', name: 'Dubai', tz: 'Asia/Dubai', lat: 25.2, lon: 55.27, region: 'mea' },
		{ key: 'cairo', name: 'Cairo', tz: 'Africa/Cairo', lat: 30.04, lon: 31.24, region: 'mea' },
		{ key: 'lagos', name: 'Lagos', tz: 'Africa/Lagos', lat: 6.52, lon: 3.38, region: 'mea' },
		{ key: 'newyork', name: 'New York', tz: 'America/New_York', lat: 40.71, lon: -74.01, region: 'americas' },
		{ key: 'toronto', name: 'Toronto', tz: 'America/Toronto', lat: 43.65, lon: -79.38, region: 'americas' },
		{ key: 'chicago', name: 'Chicago', tz: 'America/Chicago', lat: 41.88, lon: -87.63, region: 'americas' },
		{ key: 'denver', name: 'Denver', tz: 'America/Denver', lat: 39.74, lon: -104.99, region: 'americas' },
		{ key: 'sf', name: 'San Francisco', tz: 'America/Los_Angeles', lat: 37.77, lon: -122.42, region: 'americas' },
		{ key: 'la', name: 'Los Angeles', tz: 'America/Los_Angeles', lat: 34.05, lon: -118.24, region: 'americas' },
		{ key: 'saopaulo', name: 'Sao Paulo', tz: 'America/Sao_Paulo', lat: -23.55, lon: -46.63, region: 'americas' },
		{ key: 'mexico', name: 'Mexico City', tz: 'America/Mexico_City', lat: 19.43, lon: -99.13, region: 'americas' },
		{ key: 'sydney', name: 'Sydney', tz: 'Australia/Sydney', lat: -33.87, lon: 151.21, region: 'oceania' },
		{ key: 'auckland', name: 'Auckland', tz: 'Pacific/Auckland', lat: -36.85, lon: 174.76, region: 'oceania' }
	];
	const REGIONS: { key: RegionKey; title: string }[] = [
		{ key: 'asia', title: 'Asia' },
		{ key: 'europe', title: 'Europe' },
		{ key: 'mea', title: 'Middle East and Africa' },
		{ key: 'americas', title: 'Americas' },
		{ key: 'oceania', title: 'Oceania' }
	];
	const LAHORE = CITIES[1];
	const PKT = 'Asia/Karachi';
	const SLOT_START = 9 * 60;
	const SLOT_COUNT = 28;
	const SLOT_STEP = 30;
	const N_DAYS = 14;
	const NORMAL_FROM = 9;
	const NORMAL_TO = 21;

	const LAND: [number, number, number, number][] = [
		[25, 70, -140, -60],
		[55, 71, -168, -140],
		[60, 83, -55, -20],
		[8, 30, -115, -83],
		[-55, 12, -80, -35],
		[36, 71, -10, 40],
		[-35, 37, -18, 51],
		[12, 42, 35, 60],
		[8, 35, 68, 90],
		[20, 50, 75, 135],
		[50, 75, 30, 180],
		[30, 46, 130, 145],
		[-10, 8, 95, 141],
		[-39, -11, 113, 154],
		[-47, -34, 166, 179]
	];
	const isLand = (lat: number, lon: number) => LAND.some((b) => lat >= b[0] && lat <= b[1] && lon >= b[2] && lon <= b[3]);

	const tFmt = (tz: string) =>
		new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
	const hFmt = (tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hour12: false });
	const abbrFmt = (tz: string) => new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' });
	const dFmt = (tz: string) =>
		new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short' });
	const dfFmt = (tz: string) =>
		new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

	const tTime = (tz: string, d: Date) => tFmt(tz).format(d);
	const tHour = (tz: string, d: Date) => Number(hFmt(tz).format(d));
	const tAbbr = (tz: string, d: Date) => {
		const v = abbrFmt(tz).formatToParts(d).find((p) => p.type === 'timeZoneName')?.value ?? '';
		return /^GMT[+-]0$/.test(v) ? 'GMT' : v;
	};
	const tDate = (tz: string, d: Date) => dFmt(tz).format(d).replace(',', '');
	const tDateFull = (tz: string, d: Date) => dfFmt(tz).format(d).replace(',', '');

	type DayInfo = { y: number; m: number; d: number; dow: string; num: string; mon: string };
	type Slot = {
		idx: number;
		d: Date;
		pkt: string;
		cityT: string;
		cityAbbr: string;
		good: boolean;
		cityHalf: number;
		exact: string;
		aria: string;
	};

	let cityKey = $state('london');
	let q = $state('');
	let dateIdx = $state(0);
	let slotIdx = $state<number | null>(null);
	let ready = $state(false);
	let days = $state<DayInfo[]>([]);
	let hint = $state('');

	let globeEl = $state<HTMLCanvasElement | undefined>(undefined);
	let cityEl: HTMLDivElement;

	const c = $derived(CITIES.find((x) => x.key === cityKey) ?? CITIES[7]);
	const groups = $derived.by(() => {
		const n = q.trim().toLowerCase();
		return REGIONS.map((r) => ({
			...r,
			cities: CITIES.filter((x) => x.region === r.key && (!n || (x.name + ' ' + x.key).toLowerCase().includes(n)))
		})).filter((r) => r.cities.length > 0);
	});

	$effect(() => {
		const today = new Date();
		const arr: DayInfo[] = [];
		for (let i = 0; i < N_DAYS; i++) {
			const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
			const dow = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d);
			const mon = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(d);
			arr.push({ y: d.getFullYear(), m: d.getMonth(), d: d.getDate(), dow, num: pad2(d.getDate()), mon });
		}
		days = arr;
		ready = true;
	});

	const slots = $derived.by<Slot[]>(() => {
		if (!ready || !days.length) return [];
		const day = days[Math.min(dateIdx, days.length - 1)];
		const out: Slot[] = [];
		for (let i = 0; i < SLOT_COUNT; i++) {
			const mins = SLOT_START + i * SLOT_STEP;
			const hh = Math.floor(mins / 60);
			const mm = mins % 60;
			const dt = new Date(Date.UTC(day.y, day.m, day.d, hh - 5, mm));
			const pkt = tTime(PKT, dt);
			const cityT = tTime(c.tz, dt);
			const cityAbbr = tAbbr(c.tz, dt);
			const pktH = tHour(PKT, dt);
			const cityH = tHour(c.tz, dt);
			const cityMin = Number(new Intl.DateTimeFormat('en-GB', { timeZone: c.tz, minute: '2-digit' }).format(dt));
			const good = pktH >= NORMAL_FROM && pktH < NORMAL_TO && cityH >= NORMAL_FROM && cityH < NORMAL_TO;
			const pktDate = tDate(PKT, dt);
			const exact = `${pktDate}, ${pkt} PKT (${PKT}) = ${cityT} ${cityAbbr} (${c.tz})`;
			out.push({
				idx: i,
				d: dt,
				pkt,
				cityT,
				cityAbbr,
				good,
				cityHalf: cityH * 2 + (cityMin >= 30 ? 1 : 0),
				exact,
				aria: `${cityT} in ${c.name}, ${pkt} PKT, ${pktDate}`
			});
		}
		return out;
	});

	$effect(() => {
		const s = slots;
		if (!s.length) return;
		if (slotIdx === null) {
			const g = s.find((x) => x.good);
			slotIdx = g ? g.idx : 12;
		}
	});

	const slot = $derived(slotIdx !== null ? (slots[slotIdx] ?? null) : null);

	const summary = $derived.by(() => {
		if (!ready) return '';
		if (!slot) return 'Pick a slot to see the invite summary.';
		const dstr = tDate(PKT, slot.d);
		const same = c.tz === PKT;
		return same ? `${dstr}, ${slot.pkt} PKT, ${c.name}` : `${dstr}, ${slot.pkt} PKT, ${slot.cityT} ${slot.cityAbbr}, ${c.name}`;
	});

	const mailHref = $derived.by(() => {
		const base = 'mailto:spandamcpe@gmail.com';
		if (!ready || !slot) return base;
		const dstr = tDateFull(PKT, slot.d);
		const same = c.tz === PKT;
		const both = same ? `${slot.pkt} PKT` : `${slot.pkt} PKT (${slot.cityT} ${slot.cityAbbr} in ${c.name})`;
		const subj = `A time to talk: ${dstr}, ${slot.pkt} PKT${same ? '' : ` (${slot.cityT} ${slot.cityAbbr} in ${c.name})`}`;
		const lines = [
			'Hi Shahzain,',
			'',
			`I would like to talk on ${dstr} at ${both}.`,
			'',
			`Date: ${dstr}`,
			`Lahore: ${slot.pkt} PKT (${PKT})`
		];
		if (!same) lines.push(`${c.name}: ${slot.cityT} ${slot.cityAbbr} (${c.tz})`);
		lines.push(`City: ${c.name}`, '', 'I would like to talk about ');
		return base + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(lines.join('\n'));
	});

	const cellsLah = $derived(
		Array.from({ length: 48 }, (_, i) => ({ good: i >= 18 && i < 42, sel: !!slot && slot.idx + 18 === i }))
	);
	const cellsCity = $derived(
		Array.from({ length: 48 }, (_, i) => ({ good: i >= 18 && i < 42, sel: !!slot && slot.cityHalf === i }))
	);

	function cityKeyNav(e: KeyboardEvent) {
		if (e.key !== 'ArrowRight' && e.key !== 'ArrowDown' && e.key !== 'ArrowLeft' && e.key !== 'ArrowUp') return;
		const list = Array.from(cityEl.querySelectorAll<HTMLButtonElement>('.tt-city')).filter((b) => b.offsetParent !== null);
		const i = list.indexOf(document.activeElement as HTMLButtonElement);
		if (i < 0) return;
		e.preventDefault();
		const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
		list[(i + d + list.length) % list.length].focus();
	}
	function pickCity(key: string) {
		cityKey = key;
		hint = '';
		gs.holdUntil = performance.now() + 6000;
	}

	/* ---- globe ---- */
	const gs = { rot: -0.12, tilt: -0.35, holdUntil: 0, drag: false, lx: 0, ly: 0, gw: 0, gh: 0, vis: true };
	const TAU = Math.PI * 2;

	function sizeGlobe() {
		const cv = globeEl;
		if (!cv) return;
		const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
		const r = cv.getBoundingClientRect();
		gs.gw = Math.round(r.width);
		gs.gh = Math.round(r.height);
		cv.width = Math.round(gs.gw * dpr);
		cv.height = Math.round(gs.gh * dpr);
	}
	function drawGlobe(now: number, dt: number) {
		const cv = globeEl;
		if (!cv) return;
		const g = cv.getContext('2d');
		if (!g) return;
		const cc = c;
		const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
		const tgt = -((cc.lon + 20) * Math.PI) / 180;
		const target = tgt + (now > gs.holdUntil && !gs.drag ? Math.sin(now / 9000) * 0.18 + ((now % 40000) / 40000) * 0.3 : 0);
		gs.rot = gs.drag ? gs.rot : lerp(gs.rot, target, ek(dt, 500));
		const cx = gs.gw / 2;
		const cy = gs.gh / 2;
		const R = Math.min(gs.gw, gs.gh) * 0.43;
		g.setTransform(dpr, 0, 0, dpr, 0, 0);
		g.clearRect(0, 0, gs.gw, gs.gh);
		const cosT = Math.cos(gs.tilt);
		const sinT = Math.sin(gs.tilt);
		const cosR = Math.cos(gs.rot);
		const sinR = Math.sin(gs.rot);
		const projV = (x: number, y: number, z: number) => {
			const xr = x * cosR + z * sinR;
			const zr = -x * sinR + z * cosR;
			const y2 = y * cosT - zr * sinT;
			const z2 = y * sinT + zr * cosT;
			return { x: cx + xr * R, y: cy - y2 * R, z: z2 };
		};
		const P = (lat: number, lon: number) => {
			const la = (lat * Math.PI) / 180;
			const lo = (lon * Math.PI) / 180;
			return projV(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo));
		};
		g.beginPath();
		g.arc(cx, cy, R, 0, TAU);
		g.strokeStyle = 'rgba(236,236,230,.1)';
		g.lineWidth = 1;
		g.stroke();
		for (let lat = -80; lat <= 80; lat += 10) {
			for (let lon = -170; lon <= 170; lon += 10) {
				const q = P(lat, lon);
				if (q.z < -0.02) continue;
				const front = clamp(q.z, 0, 1);
				const land = isLand(lat, lon);
				if (land) {
					g.beginPath();
					g.arc(q.x, q.y, 1.3 + 1.1 * front, 0, TAU);
					g.fillStyle = 'rgba(236,236,230,' + (0.24 + 0.68 * front * front).toFixed(3) + ')';
					g.fill();
				} else {
					g.beginPath();
					g.arc(q.x, q.y, 0.55 + 0.75 * front, 0, TAU);
					g.fillStyle = 'rgba(236,236,230,' + (0.07 + 0.26 * front * front).toFixed(3) + ')';
					g.fill();
				}
			}
		}
		// great-circle arc between Lahore and the city
		{
			const v = (lat: number, lon: number) => {
				const la = (lat * Math.PI) / 180;
				const lo = (lon * Math.PI) / 180;
				return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
			};
			const a = v(LAHORE.lat, LAHORE.lon);
			const b = v(cc.lat, cc.lon);
			const om = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
			if (om > 1e-4) {
				const so = Math.sin(om);
				const steps = 46;
				for (let i = 0; i <= steps; i++) {
					const t = i / steps;
					const k1 = Math.sin((1 - t) * om) / so;
					const k2 = Math.sin(t * om) / so;
					const q = projV(a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2);
					if (q.z < 0.02) continue;
					const fr = clamp(q.z, 0, 1);
					g.beginPath();
					g.arc(q.x, q.y, i % 2 === 0 ? 1.6 : 1.0, 0, TAU);
					g.fillStyle = 'rgba(236,236,230,' + (0.22 + 0.66 * fr).toFixed(3) + ')';
					g.fill();
				}
			}
		}
		const mk = (p: { lat: number; lon: number }, label: string, strong: boolean) => {
			const q = P(p.lat, p.lon);
			if (q.z <= -0.05) return;
			const fade = clamp((q.z + 0.05) / 0.25, 0, 1);
			g.beginPath();
			g.arc(q.x, q.y, strong ? 5 : 3.6, 0, TAU);
			g.fillStyle = 'rgba(236,236,230,' + (0.4 + 0.6 * fade).toFixed(3) + ')';
			g.fill();
			g.beginPath();
			g.arc(q.x, q.y, strong ? 11 : 8, 0, TAU);
			g.strokeStyle = 'rgba(236,236,230,' + (0.35 * fade).toFixed(3) + ')';
			g.lineWidth = 1;
			g.stroke();
			if (q.z > 0.05) {
				g.font = '11px "JetBrains Mono", monospace';
				g.fillStyle = 'rgba(236,236,230,' + (0.85 * fade).toFixed(3) + ')';
				g.fillText(label, q.x + 14, q.y - 8);
			}
		};
		mk(LAHORE, 'LAHORE', false);
		mk(cc, cc.name.toUpperCase(), true);
	}

	$effect(() => {
		sizeGlobe();
		if (engine.reduce) {
			gs.rot = -((c.lon + 20) * Math.PI) / 180;
			drawGlobe(0, 16);
		}
		const onResize = () => {
			sizeGlobe();
			if (engine.reduce) {
				gs.rot = -((c.lon + 20) * Math.PI) / 180;
				drawGlobe(0, 16);
			}
		};
		window.addEventListener('resize', onResize, { passive: true });
		let ro: ResizeObserver | undefined;
		if (globeEl && 'ResizeObserver' in window) {
			ro = new ResizeObserver(() => sizeGlobe());
			ro.observe(globeEl);
		}
		let io: IntersectionObserver | undefined;
		if (globeEl && 'IntersectionObserver' in window) {
			io = new IntersectionObserver(
				(es) => {
					gs.vis = es[0].isIntersecting;
				},
				{ threshold: 0.01 }
			);
			io.observe(globeEl);
		}
		const off = engine.tick((now, dt) => {
			if (gs.vis && !engine.reduce) drawGlobe(now, dt);
		});
		return () => {
			window.removeEventListener('resize', onResize);
			ro?.disconnect();
			io?.disconnect();
			off();
		};
	});
	$effect(() => {
		void c.key;
		if (!engine.reduce) return;
		if (!globeEl) return;
		gs.rot = -((c.lon + 20) * Math.PI) / 180;
		drawGlobe(0, 16);
	});

	function onDown(e: PointerEvent) {
		gs.drag = true;
		gs.lx = e.clientX;
		gs.ly = e.clientY;
		try {
			globeEl?.setPointerCapture(e.pointerId);
		} catch {
			/* ignore */
		}
	}
	function onMove(e: PointerEvent) {
		if (!gs.drag) return;
		gs.rot -= (e.clientX - gs.lx) * 0.008;
		gs.tilt = clamp(gs.tilt - (e.clientY - gs.ly) * 0.004, -1.1, 1.1);
		gs.lx = e.clientX;
		gs.ly = e.clientY;
		gs.holdUntil = performance.now() + 5000;
	}
	function endDrag() {
		gs.drag = false;
		gs.holdUntil = performance.now() + 3500;
	}
</script>

<section class="talk" id="talk" aria-labelledby="h-talk">
	<div class="wrap">
		<div class="sec-head rv" use:reveal>
			<h2 class="sec-title" id="h-talk"><span class="idx">05</span>Let's talk</h2>
		</div>
		<div class="tt-grid">
			<div class="globe-wrap rv" use:reveal>
				<canvas
					id="globe"
					aria-label="A dot globe. Drag to spin it."
					bind:this={globeEl}
					onpointerdown={onDown}
					onpointermove={onMove}
					onpointerup={endDrag}
					onpointercancel={endDrag}
				></canvas>
			</div>
			<div class="tt-right">
				<div class="tt-step">
					<div class="tt-step-h">
						<span class="tt-n">01</span><h3>City</h3>
						<span class="tt-cur" id="tt-city-now">{c.name} · {c.tz.replace(/_/g, ' ')}</span>
					</div>
					<div class="tt-search">
						<Icon name="search" /><input
							type="search"
							bind:value={q}
							placeholder="Filter cities: tokyo, sao, new..."
							aria-label="Filter cities"
							autocomplete="off"
							spellcheck="false"
						/>
					</div>
					<div class="tt-cities" role="group" aria-label="Choose a city" bind:this={cityEl} onkeydown={cityKeyNav}>
						{#each groups as grp (grp.key)}
							<div class="tt-grp">
								<span class="tt-grp-h">{grp.title}</span>
								<div class="tt-city-list">
									{#each grp.cities as x (x.key)}
										<button
											class="tt-city"
											type="button"
											data-city={x.key}
											aria-pressed={cityKey === x.key}
											onclick={() => pickCity(x.key)}
										>
											<i aria-hidden="true"></i>{x.name}
										</button>
									{/each}
								</div>
							</div>
						{/each}
					</div>
				</div>
				<div class="tt-step">
					<div class="tt-step-h">
						<span class="tt-n">02</span><h3>Date</h3>
						<span class="tt-cur">Next 14 days, your time</span>
					</div>
					{#if ready}
						<div class="tt-dates" role="group" aria-label="Choose a date">
							{#each days as d, i (i)}
								<button
									class="tt-date"
									type="button"
									data-day={i}
									aria-pressed={dateIdx === i}
									aria-label={`${d.dow} ${d.num} ${d.mon}`}
									onclick={() => (dateIdx = i)}
								>
									<span class="dow">{d.dow}</span><b>{d.num}</b><small>{d.mon}</small>
								</button>
							{/each}
						</div>
					{:else}
						<p class="tt-placeholder">The 14 day date strip loads with JavaScript.</p>
					{/if}
				</div>
				<div class="tt-step">
					<div class="tt-step-h">
						<span class="tt-n">03</span><h3>Slot</h3>
						<span class="tt-cur">30 minutes, 09:00 to 23:00 PKT</span>
					</div>
					{#if ready}
						<div class="tt-slots" role="group" aria-label="Choose a 30 minute slot">
							{#each slots as s (s.idx)}
								<button
									class="tt-slot"
									class:good={s.good}
									type="button"
									data-slot={s.idx}
									aria-pressed={slotIdx === s.idx}
									aria-label={s.aria}
									onclick={() => (slotIdx = s.idx)}
									onpointerenter={() => (hint = s.exact)}
									onpointerleave={() => (hint = '')}
									onfocus={() => (hint = s.exact)}
									onblur={() => (hint = '')}
								>
									<b>{s.cityT}</b><span>{s.pkt} PKT</span>
								</button>
							{/each}
						</div>
						<p class="tt-hint" id="tt-hint" aria-live="polite">{hint}</p>
					{:else}
						<p class="tt-placeholder">Slots load with JavaScript.</p>
					{/if}
				</div>
			</div>
		</div>
		<div class="tt-bottom">
			<div class="tt-ruler" aria-label="Overlap ruler">
				<div class="tt-row">
					<span class="tt-row-h">Lahore</span>
					<div class="tt-bars" data-ruler="lahore">
						{#each cellsLah as cell, i (i)}
							<i class:good={cell.good} class:sel={cell.sel}></i>
						{/each}
					</div>
				</div>
				<div class="tt-row">
					<span class="tt-row-h">{c.name}</span>
					<div class="tt-bars" data-ruler="city">
						{#each cellsCity as cell, i (i)}
							<i class:good={cell.good} class:sel={cell.sel}></i>
						{/each}
					</div>
				</div>
				<div class="tt-ticks" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
				<div class="tt-legend" aria-hidden="true">
					<span><i class="g"></i>Normal hours, 09 to 21</span><span><i class="s"></i>Selected slot</span>
				</div>
			</div>
			<div class="tt-sum">
				<span class="mono">The invite</span>
				<p class="tt-sum-line" id="tt-summary" aria-live="polite">{summary || 'Pick a slot to see the invite summary.'}</p>
				<p class="tt-sum-note">
					{c.name} is {c.tz.replace(/_/g, ' ')}. Slots run 09:00 to 23:00 Lahore time (PKT, UTC+5) in 30 minute steps.
				</p>
				<a class="tt-send" id="tt-mail" href={mailHref}><Icon name="mail" />Send the invite</a>
			</div>
		</div>
	</div>
</section>
