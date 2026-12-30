<script lang="ts">
	import { onMount } from 'svelte';
	import { engine } from '$lib/engine';
	import { ui } from '$lib/ui.svelte';

	const FACTS = ['18 repositories', '12,534 commits', '16 packages', 'Tandem 4.13.0', 'MIT'];
	let rootEl: HTMLDivElement;
	let hidden = $state(false);
	let count = $state('000');
	let bar = $state(0);
	let factI = $state(-1);
	let sw = $state(false);
	let showSkip = $state(false);
	let skipFn: (() => void) | null = null;

	onMount(() => {
		let seen = false;
		try {
			seen = sessionStorage.getItem('sk_splash_v2') === '1';
		} catch (err) {
			/* ignore */
		}
		if (seen) {
			hidden = true;
			ui.heroReveal = true;
			return;
		}
		try {
			sessionStorage.setItem('sk_splash_v2', '1');
		} catch (err) {
			/* ignore */
		}
		const sk = ((window as any).__sk ||= { splashStart: 0, splashHidden: 0 });
		sk.splashStart = performance.now();
		let off: (() => void) | undefined;
		let done = false;
		const timers: ReturnType<typeof setTimeout>[] = [];
		const finish = (fast: boolean) => {
			if (done) return;
			done = true;
			skipFn = null;
			off?.();
			off = undefined;
			ui.heroReveal = true;
			rootEl.classList.add('seam');
			if (fast) rootEl.classList.add('fast');
			requestAnimationFrame(() => rootEl.classList.add('open'));
			timers.push(
				setTimeout(
					() => {
						hidden = true;
						document.documentElement.classList.remove('splashing');
						engine.setSplash(false);
						sk.splashHidden = performance.now();
					},
					fast ? 720 : 1240
				)
			);
		};
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && !done) {
				e.preventDefault();
				finish(true);
			}
		};
		window.addEventListener('keydown', onKey);
		if (engine.reduce) {
			ui.heroReveal = true;
			requestAnimationFrame(() =>
				requestAnimationFrame(() => {
					rootEl.classList.add('fade');
					timers.push(
						setTimeout(() => {
							hidden = true;
							sk.splashHidden = performance.now();
						}, 520)
					);
				})
			);
			return () => {
				window.removeEventListener('keydown', onKey);
				timers.forEach(clearTimeout);
			};
		}
		engine.setSplash(true);
		document.documentElement.classList.add('splashing');
		skipFn = () => finish(true);
		const start = () => {
			if (done) return;
			const t0 = performance.now();
			requestAnimationFrame(() => rootEl.classList.add('on'));
			let busy = false;
			off = engine.tick((now: number) => {
				const t = now - t0;
				if (t >= 600) showSkip = true;
				const p = Math.min(1, Math.max(0, t / 2600));
				const e = 1 - Math.pow(1 - p, 2.2);
				count = String(Math.round(e * 100)).padStart(3, '0');
				bar = e;
				const fi = Math.min(FACTS.length - 1, Math.floor(t / 500));
				if (fi !== factI && !busy) {
					if (factI < 0) {
						factI = fi;
					} else {
						busy = true;
						sw = true;
						const target = fi;
						timers.push(
							setTimeout(() => {
								factI = target;
								requestAnimationFrame(() => {
									sw = false;
									busy = false;
								});
							}, 170)
						);
					}
				}
				if (t >= 2750 && !rootEl.classList.contains('seam')) {
					rootEl.classList.add('seam');
					ui.heroReveal = true;
				}
				if (t >= 3080) finish(false);
			});
		};
		const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
		Promise.race([fontsReady, new Promise((r) => setTimeout(r, 900))]).then(start);
		return () => {
			window.removeEventListener('keydown', onKey);
			off?.();
			timers.forEach(clearTimeout);
			document.documentElement.classList.remove('splashing');
			engine.setSplash(false);
		};
	});
</script>

<div class="splash" id="splash" bind:this={rootEl} hidden={hidden}>
	<div class="sp-panel sp-l" aria-hidden="true"></div>
	<div class="sp-panel sp-r" aria-hidden="true"></div>
	<div class="sp-stage">
		<div class="sp-top">
			<span>Shahzain Khan · Portfolio</span><span class="sp-count" id="sp-count">{count}</span>
		</div>
		<div class="sp-name" aria-hidden="true">
			<span class="sp-m"><span class="sp-n">SHAHZAIN</span></span>
			<span class="sp-m"><span class="sp-n">KHAN</span></span>
		</div>
		<div class="sp-mid">
			<span class="sp-dot" aria-hidden="true"></span>
			<span id="sp-fact">
				{#each FACTS as f, i (i)}
					<span class="sp-fact" class:sw hidden={i !== factI}>{f}</span>
				{/each}
			</span>
		</div>
		<div class="sp-bot">
			<div class="sp-bar"><i style={`transform:scaleX(${bar.toFixed(3)})`}></i></div>
			<button class="sp-skip" class:show={showSkip} id="sp-skip" type="button" onclick={() => skipFn?.()}
				>Skip</button
			>
		</div>
	</div>
</div>
