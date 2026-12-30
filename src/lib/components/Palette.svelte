<script lang="ts">
	import { goto } from '$app/navigation';
	import { PALETTE } from '$lib/data';
	import { engine } from '$lib/engine';
	import { ui } from '$lib/ui.svelte';
	import Icon from './Icon.svelte';

	let q = $state('');
	let sel = $state(0);
	let inputEl = $state<HTMLInputElement | undefined>();
	let prevFocus: HTMLElement | null = null;
	const vis = $derived(
		PALETTE.filter((it) => !q.trim() || (it.label + ' ' + it.group).toLowerCase().includes(q.trim().toLowerCase()))
	);

	function close() {
		ui.paletteOpen = false;
	}
	function goItem(it: { href: string } | undefined) {
		if (!it) return;
		const href = it.href;
		close();
		if (href.startsWith('/#')) {
			const id = href.slice(2);
			if (location.pathname === '/' || location.pathname === '') {
				history.replaceState(null, '', href);
				engine.goTo(document.getElementById(id));
			} else {
				goto(href);
			}
		} else {
			goto(href);
		}
	}
	function onKey(e: KeyboardEvent) {
		const n = vis.length;
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			sel = (sel + 1) % Math.max(1, n);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			sel = (sel - 1 + Math.max(1, n)) % Math.max(1, n);
		} else if (e.key === 'Enter') {
			e.preventDefault();
			goItem(vis[sel]);
		} else if (e.key === 'Escape') {
			e.preventDefault();
			close();
		}
	}

	$effect(() => {
		const onGlobal = (e: KeyboardEvent) => {
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				ui.paletteOpen = !ui.paletteOpen;
			} else if (e.key === 'Escape' && ui.paletteOpen) {
				close();
			}
		};
		window.addEventListener('keydown', onGlobal);
		return () => window.removeEventListener('keydown', onGlobal);
	});

	$effect(() => {
		if (ui.paletteOpen) {
			q = '';
			sel = 0;
			prevFocus = document.activeElement as HTMLElement | null;
			requestAnimationFrame(() => inputEl?.focus());
		} else if (prevFocus) {
			try {
				prevFocus.focus({ preventScroll: true });
			} catch (err) {
				/* ignore */
			}
			prevFocus = null;
		}
	});
	$effect(() => {
		if (q !== '') sel = 0;
	});
</script>

{#if ui.paletteOpen}
	<div class="pal" id="pal" role="presentation">
		<div class="pal-bg" onclick={close}></div>
		<div class="pal-box" role="dialog" aria-modal="true" aria-label="Command palette">
			<div class="pal-in">
				<Icon name="search" />
				<input
					bind:this={inputEl}
					bind:value={q}
					class="pal-input"
					id="pal-input"
					type="text"
					placeholder="Jump to Work, Journey, a project..."
					autocomplete="off"
					spellcheck="false"
					role="combobox"
					aria-expanded="true"
					aria-controls="pal-list"
					aria-autocomplete="list"
					aria-label="Search places"
					{onKey}
				/>
			</div>
			<ul class="pal-list" id="pal-list" role="listbox" aria-label="Places">
				{#each vis as it, i (it.href)}
					<li role="none">
						<button
							class="pal-item"
							id={`pal-${i + 1}`}
							role="option"
							aria-selected={i === sel}
							type="button"
							onclick={() => goItem(it)}
							onpointermove={() => (sel = i)}
						>
							{it.label} <small>{it.group}</small>
						</button>
					</li>
				{/each}
			</ul>
			{#if vis.length === 0}
				<p class="pal-empty" id="pal-empty">No match. Try Work, Journey, Tandem or a project name.</p>
			{/if}
			<p class="pal-foot">Up Down to move · Enter to open · Esc to close · Ctrl K</p>
		</div>
	</div>
{/if}
