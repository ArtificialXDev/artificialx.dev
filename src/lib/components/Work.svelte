<script lang="ts">
	import { CATS, REPOS } from '$lib/data';
	import { engine, ek, lerp, clamp, fmtInt, pad2 } from '$lib/engine';
	import { live, repoCommits, repoVersion, liveTime } from '$lib/live.svelte';
	import { reveal } from '$lib/actions';
	import Icon from './Icon.svelte';

	const cats = $derived(
		CATS.map((c) => {
			const rows = REPOS.filter((r) => r.cat === c.key);
			return { ...c, rows, commits: rows.reduce((a, r) => a + repoCommits(r.name, r.commits), 0) };
		})
	);
	const shownCats = $derived(cats.filter((c) => filter === 'all' || c.key === filter));

	let filter = $state('all');
	let collapsed = $state<Record<string, boolean>>({});
	let openRow = $state<string | null>(null);
	let focusRow = $state<string | null>(null);
	type CardData = { num: string; name: string; meta: string; line: string; href: string };
	let cardData = $state<CardData | null>(null);
	let cardOn = $state(false);
	let cardEl = $state<HTMLDivElement | undefined>(undefined);
	let artEl = $state<HTMLCanvasElement | undefined>(undefined);
	let indexEl: HTMLDivElement;
	const pos = { x: 0, y: 0, tx: 0, ty: 0 };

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
	function drawArt(cv: HTMLCanvasElement, name: string) {
		const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
		const w = cv.clientWidth || 300;
		const h = cv.clientHeight || 86;
		cv.width = Math.round(w * dpr);
		cv.height = Math.round(h * dpr);
		const g = cv.getContext('2d');
		if (!g) return;
		g.setTransform(dpr, 0, 0, dpr, 0, 0);
		g.clearRect(0, 0, w, h);
		const seed = hashSeed(name);
		const r = rng(seed);
		const v = seed % 3;
		g.strokeStyle = '#6C9BFF';
		g.fillStyle = '#6C9BFF';
		if (v === 0) {
			const cx = w * (0.25 + 0.5 * r());
			const cy = h * 0.5;
			for (let i = 0; i < 5; i++) {
				g.globalAlpha = 0.85 - i * 0.15;
				g.lineWidth = 1.4;
				g.beginPath();
				g.arc(cx, cy, 7 + i * 8 + r() * 3, 0, Math.PI * 2);
				g.stroke();
			}
			g.globalAlpha = 1;
			g.beginPath();
			g.arc(cx, cy, 3.2, 0, Math.PI * 2);
			g.fill();
			if (r() > 0.4) {
				g.fillStyle = '#C3D4FF';
				g.beginPath();
				g.arc(w * (0.12 + 0.76 * r()), h * (0.2 + 0.6 * r()), 2.4, 0, Math.PI * 2);
				g.fill();
			}
		} else if (v === 1) {
			const n = 16;
			const bw = (w - 28) / n;
			for (let i = 0; i < n; i++) {
				const hh = (0.12 + 0.8 * r()) * (h - 18);
				g.globalAlpha = 0.35 + 0.55 * r();
				g.fillRect(14 + i * bw + 1, h - 8 - hh, bw - 3, hh);
			}
			g.globalAlpha = 0.9;
			g.fillStyle = '#C3D4FF';
			g.fillRect(14, h - 10, w - 28, 1);
		} else {
			const rows = 6;
			for (let i = 0; i < rows; i++) {
				const y = 13 + i * ((h - 26) / (rows - 1));
				const ind = i % 3 === 0 ? 12 : 26;
				g.fillStyle = '#6C9BFF';
				g.globalAlpha = 0.75;
				g.fillRect(ind, y, (0.25 + 0.6 * r()) * (w - ind - 16), 3);
				if (r() > 0.55) {
					g.globalAlpha = 1;
					g.fillStyle = '#C3D4FF';
					g.fillRect(ind + 6 + (0.2 + 0.5 * r()) * (w - 60), y, 18 + r() * 30, 3);
				}
			}
		}
		g.globalAlpha = 1;
	}

	function aim() {
		if (!cardEl) return;
		const cw = cardEl.offsetWidth || 336;
		const ch = cardEl.offsetHeight || 220;
		let tx = engine.ptr.x + 26;
		const ty = engine.ptr.y + 22;
		if (tx + cw > window.innerWidth - 12) tx = engine.ptr.x - cw - 26;
		pos.tx = clamp(tx, 12, Math.max(12, window.innerWidth - cw - 12));
		pos.ty = clamp(ty, 12, Math.max(12, window.innerHeight - ch - 12));
	}

	function showCard(btn: HTMLElement) {
		if (!engine.fine || engine.reduce) return;
		const name = btn.dataset.name || '';
		const repo = REPOS.find((r) => r.name === name);
		if (!repo) return;
		const meta = `${fmtInt(repoCommits(repo.name, repo.commits))} commits · ${repo.lang} · ${repo.access}`;
		if (!cardData || cardData.name !== name) {
			cardData = { num: btn.dataset.num || '', name, meta, line: repo.line, href: repo.href ?? '' };
		}
		cardOn = true;
	}
	function hideCard() {
		if (!cardOn) return;
		cardOn = false;
		focusRow = null;
	}

	$effect(() => {
		if (!cardData || !cardOn) return;
		// after DOM update: draw art and place the card
		if (artEl) drawArt(artEl, cardData.name);
		aim();
		pos.x = pos.tx;
		pos.y = pos.ty;
		if (cardEl) cardEl.style.transform = `translate3d(${pos.x.toFixed(1)}px,${pos.y.toFixed(1)}px,0)`;
	});

	$effect(() => {
		if (!cardOn || engine.reduce) return;
		const onScroll = () => hideCard();
		window.addEventListener('wheel', onScroll, { passive: true });
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('touchmove', onScroll, { passive: true });
		const off = engine.tick((now, dt) => {
			if (!cardEl) return;
			aim();
			const k = ek(dt, 140);
			pos.x = lerp(pos.x, pos.tx, k);
			pos.y = lerp(pos.y, pos.ty, k);
			cardEl.style.transform = `translate3d(${pos.x.toFixed(1)}px,${pos.y.toFixed(1)}px,0)`;
		});
		return () => {
			window.removeEventListener('wheel', onScroll);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('touchmove', onScroll);
			off();
		};
	});

	function onIndexPointerOver(e: PointerEvent) {
		if (e.pointerType === 'touch') {
			hideCard();
			return;
		}
		const b = (e.target as Element).closest('.row-btn') as HTMLElement | null;
		if (!b) {
			hideCard();
			return;
		}
		if (!cardOn || focusRow !== b.dataset.name) showCard(b);
	}
	function onIndexPointerDown(e: PointerEvent) {
		if (e.pointerType === 'touch') hideCard();
	}
	function onIndexKey(e: KeyboardEvent) {
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		if (!indexEl) return;
		const vis = Array.from(indexEl.querySelectorAll<HTMLButtonElement>('.row-btn')).filter((b) => b.offsetParent !== null);
		const i = vis.indexOf(document.activeElement as HTMLButtonElement);
		if (i < 0) return;
		e.preventDefault();
		const nx = vis[(i + (e.key === 'ArrowDown' ? 1 : -1) + vis.length) % vis.length];
		nx.focus();
	}
	function pickFilter(f: string) {
		filter = f;
		openRow = null;
		hideCard();
	}
</script>

<section class="section work" id="work" aria-labelledby="h-work">
	<span class="ghost" aria-hidden="true">INDEX</span>
	<div class="wrap">
		<div class="sec-head rv" use:reveal>
			<h2 class="sec-title" id="h-work"><span class="idx">01</span>Work</h2>
		</div>
		<div class="filters rv" role="group" aria-label="Filter work by category" use:reveal>
			<button class="fchip" type="button" data-filter="all" aria-pressed={filter === 'all'} onclick={() => pickFilter('all')}>
				All <b>18</b>
			</button>
			{#each cats as c (c.key)}
				<button class="fchip" type="button" data-filter={c.key} aria-pressed={filter === c.key} onclick={() => pickFilter(c.key)}>
					{c.title} <b>{c.rows.length}</b>
				</button>
			{/each}
		</div>
		<div
			id="index"
			bind:this={indexEl}
			onkeydown={onIndexKey}
			onpointerover={onIndexPointerOver}
			onpointerdown={onIndexPointerDown}
			onpointerleave={hideCard}
		>
			{#key filter}
				{#each shownCats as c, ci (c.key)}
					{@const isCollapsed = !!collapsed[c.key]}
					<div
						class="cat"
						class:can-open={engine.fine}
						class:collapsed={isCollapsed}
						data-cat={c.key}
						style={`animation:catIn .55s cubic-bezier(.16,1,.3,1) ${ci * 60}ms both`}
					>
						<button
							class="cat-head"
							type="button"
							aria-expanded={!isCollapsed}
							aria-controls={`cat-${c.key}`}
							onclick={() => {
								collapsed[c.key] = !collapsed[c.key];
								hideCard();
							}}
						>
							<span class="cat-ico"><Icon name={c.icon} /></span>
							<span class="cat-title">
								<span class="cat-name">{c.title}</span>
								<span class="cat-sub"><b>{c.rows.length} projects</b> <b>{fmtInt(c.commits)} commits</b></span>
							</span>
							<span class="cat-toggle" aria-hidden="true"></span>
						</button>
						<div class="cat-body" id={`cat-${c.key}`}>
							<div>
								<div class="cat-body-in">
									<ol class="index" role="list">
										{#each c.rows as r, i (r.name)}
											{@const no = pad2(i + 1)}
											{@const isOpen = openRow === r.name}
											<li class="row" class:is-open={isOpen} class:is-focus={focusRow === r.name}>
												<div class="row-head">
													<button
														class="row-btn"
														class:no-x={!!r.href}
														type="button"
														aria-expanded={engine.fine ? isOpen : true}
														aria-controls={`d-${r.name}`}
														data-num={no}
														data-name={r.name}
														onclick={() => (openRow = isOpen ? null : r.name)}
														onfocus={(e) => {
															focusRow = r.name;
															showCard(e.currentTarget as HTMLElement);
														}}
													>
														<span class="row-num">{no}</span>
														<span class="row-name">{r.name}{#if repoVersion(r.name)}{' '}<span class="row-ver">{repoVersion(r.name)}</span>{/if}</span>
														<span class="row-meta">
															<span class="m-c"><Icon name="commit" />{fmtInt(repoCommits(r.name, r.commits))} commits</span>
															<span class="m-l">{r.lang}</span>
															<span class={r.access === 'Public' ? 'tag' : 'tag is-priv'}>{r.access}</span>
														</span>
														{#if !r.href}<span class="row-x" aria-hidden="true"></span>{/if}
													</button>
													{#if r.href}
														<a class="row-open mag" href={r.href} aria-label={`Open the ${r.name} project page`}
															>Open project<Icon name="arrow" /></a
														>
													{/if}
												</div>
												<div class="row-detail" id={`d-${r.name}`}>
													<div class="rd-in">
														<div class="rd-grid">
															<div class="rd-body">
																<p class="rd-line">{r.line}</p>
																<p class="rd-sub">
																	<span>{fmtInt(repoCommits(r.name, r.commits))} commits</span><span>{r.lang}</span><span>{r.access}</span>
																</p>
																{#if r.href}
																	<a class="rd-link" href={r.href}><Icon name="arrow" />Open the {r.name} page</a>
																{/if}
																{#if r.access === 'Public'}
																	<a
																		class="rd-link"
																		href={`https://github.com/Unanimous-Inc/${r.name}`}
																		target="_blank"
																		rel="noopener"><Icon name="external" />github.com/Unanimous-Inc/{r.name}</a
																	>
																{:else}
																	<span class="rd-none"><Icon name="lock" />Private repository, not linked</span>
																{/if}
															</div>
														</div>
													</div>
												</div>
											</li>
										{/each}
									</ol>
								</div>
							</div>
						</div>
					</div>
				{/each}
			{/key}
		</div>
		{#if live.ok}
			<p class="live-note mono">live from GitHub, {liveTime()} PKT</p>
		{/if}
	</div>
</section>

{#if cardData}
	<div class="card" class:on={cardOn} id="card" aria-hidden="true" bind:this={cardEl}>
		<canvas class="card-art" id="c-art" bind:this={artEl}></canvas>
		<div class="card-top">
			<span class="card-num" id="c-num">{cardData.num}</span>
			<span class="card-meta" id="c-meta">{cardData.meta}</span>
		</div>
		<strong class="card-name" id="c-name">{cardData.name}</strong>
		<p class="card-line" id="c-line">{cardData.line}</p>
		{#if cardData.href}
			<span class="card-open" id="c-open">Open project<Icon name="arrow" /></span>
		{/if}
	</div>
{/if}
