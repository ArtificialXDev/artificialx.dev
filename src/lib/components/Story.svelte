<script lang="ts">
	import { engine, clamp, pad2 } from '$lib/engine';
	import { artHtml, type Chapter } from '$lib/data';
	import Icon from './Icon.svelte';

	let {
		id,
		chapters,
		skip,
		title = 'Story'
	}: { id: string; chapters: Chapter[]; skip: string; title?: string } = $props();

	let sectionEl: HTMLDivElement;
	let pinned = $state(false);
	let active = $state(0);
	let fill = $state(0);
	let tx = $state(0);
	let stackOn = $state<boolean[]>([]);
	let openNote = $state(-1);
	const n = $derived(chapters.length);
	const num = $derived(pad2(active + 1));

	$effect(() => {
		if (!sectionEl) return;
		const mq = window.matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)');
		let io: IntersectionObserver | undefined;
		const refresh = () => {
			pinned = mq.matches && !engine.reduce;
			stackOn = chapters.map(() => engine.reduce);
			io?.disconnect();
			io = undefined;
			if (pinned) {
				sectionEl.style.height = Math.round(window.innerHeight * chapters.length) + 'px';
				active = 0;
				stackOn = chapters.map(() => false);
			} else {
				sectionEl.style.height = '';
				tx = 0;
				fill = 0;
				if (!engine.reduce && 'IntersectionObserver' in window) {
					io = new IntersectionObserver(
						(es) => {
							for (const en of es) {
								if (en.isIntersecting) stackOn[Number((en.target as HTMLElement).dataset.i)] = true;
							}
						},
						{ threshold: 0.25 }
					);
					Array.from(sectionEl.querySelectorAll('.chap')).forEach((c) => io!.observe(c));
				}
			}
		};
		refresh();
		window.addEventListener('resize', refresh, { passive: true });
		mq.addEventListener?.('change', refresh);
		const off = engine.tick(() => {
			if (!pinned) return;
			const r = sectionEl.getBoundingClientRect();
			const total = sectionEl.offsetHeight - window.innerHeight;
			if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
			const p = clamp(-r.top / Math.max(1, total), 0, 1);
			tx = -p * (chapters.length - 1) * sectionEl.clientWidth;
			fill = p;
			active = Math.round(p * (chapters.length - 1));
		});
		return () => {
			window.removeEventListener('resize', refresh);
			mq.removeEventListener?.('change', refresh);
			io?.disconnect();
			off();
		};
	});

	function goChap(i: number) {
		const idx = clamp(i, 0, chapters.length - 1);
		if (!pinned) {
			const el = document.getElementById(`${id}-c${idx + 1}`);
			el?.scrollIntoView({ behavior: engine.reduce ? 'auto' : 'smooth', block: 'start' });
			active = idx;
			return;
		}
		const top = sectionEl.getBoundingClientRect().top + window.scrollY;
		const total = sectionEl.offsetHeight - window.innerHeight;
		engine.scrollToY(top + (idx / Math.max(1, chapters.length - 1)) * total);
	}
	function onRailKey(e: KeyboardEvent, i: number) {
		if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
			e.preventDefault();
			const ni =
				e.key === 'Home'
					? 0
					: e.key === 'End'
						? chapters.length - 1
						: clamp(i + (e.key === 'ArrowRight' ? 1 : -1), 0, chapters.length - 1);
			goChap(ni);
			requestAnimationFrame(() =>
				sectionEl.querySelectorAll<HTMLElement>('.rail-btn')[ni]?.focus()
			);
		}
	}
	function onSectionKey(e: KeyboardEvent) {
		const t = e.target as HTMLElement;
		if (t.closest('.c-stat') || t.closest('.rail')) return;
		if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
			e.preventDefault();
			goChap(active + (e.key === 'ArrowRight' ? 1 : -1));
		}
	}
	function isOn(i: number) {
		return pinned ? active === i : stackOn[i];
	}
</script>

<section
	class="story"
	class:stacked={!pinned}
	id={id}
	data-story
	aria-labelledby={`${id}-h`}
	tabindex="-1"
	bind:this={sectionEl}
	onkeydown={onSectionKey}
>
	<div class="story-pin">
		<div class="story-head">
			<h2 id={`${id}-h`}><Icon name="play" />{title}</h2>
			<span class="story-count"><b data-story-num>{num}</b>/{pad2(n)}</span>
			<a class="story-skip" href={skip}>Skip story</a>
		</div>
		<div class="story-view">
			<div
				class="story-track"
				style={pinned ? `transform:translate3d(${tx.toFixed(1)}px,0,0)` : undefined}
			>
				{#each chapters as c, i (i)}
					<article
						class="chap"
						class:on={isOn(i)}
						class:stat-open={openNote === i}
						data-i={i}
						id={`${id}-c${i + 1}`}
					>
						<span class="chap-n" aria-hidden="true">{pad2(i + 1)}</span>
						<div class="chap-main">
							<span class="chap-tag">{c.tag ?? `Chapter ${pad2(i + 1)}`}</span>
							<h3 class="chap-title">{@html c.title}</h3>
							<p class="chap-text">{@html c.text}</p>
							{#if c.stat}
								<div class="chap-stat">
									{#if c.note}
										<button
											class="c-stat"
											type="button"
											aria-expanded={openNote === i}
											onclick={() => (openNote = openNote === i ? -1 : i)}
										>
											<span class="c-stat-n">{c.stat}<Icon name={c.statIcon ?? 'commit'} /></span>
											<span class="c-stat-l">{c.statLabel} <Icon name="plus" /></span>
										</button>
									{:else}
										<div class="c-stat">
											<span class="c-stat-n">{c.stat}<Icon name={c.statIcon ?? 'commit'} /></span>
											<span class="c-stat-l">{c.statLabel}</span>
										</div>
									{/if}
								</div>
								{#if c.note}
									<div class="c-note"><span><p>{c.note}</p></span></div>
								{/if}
							{/if}
						</div>
						<div class="chap-art" aria-hidden="true">
							{@html artHtml(c)}
							<span class="ga-cap">{c.cap ?? ''}</span>
						</div>
					</article>
				{/each}
			</div>
		</div>
		<div class="story-rail">
			<div class="rail-line"><i style={`transform:scaleX(${pinned ? fill.toFixed(4) : 0})`}></i></div>
			<ol class="rail" role="tablist" aria-label={`${title} chapters`}>
				{#each chapters as c, i (i)}
					<li role="presentation">
						<button
							class="rail-btn"
							type="button"
							role="tab"
							aria-selected={active === i}
							id={`${id}-r${i + 1}`}
							aria-controls={`${id}-c${i + 1}`}
							tabindex={active === i ? 0 : -1}
							onclick={() => goChap(i)}
							onkeydown={(e) => onRailKey(e, i)}
						>
							<i></i><span>{c.rail}</span>
						</button>
					</li>
				{/each}
			</ol>
		</div>
	</div>
</section>
