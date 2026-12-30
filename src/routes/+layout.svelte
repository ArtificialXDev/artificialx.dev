<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import Nav from '$lib/components/Nav.svelte';
	import Cursor from '$lib/components/Cursor.svelte';
	import Palette from '$lib/components/Palette.svelte';
	import { engine } from '$lib/engine';
	import { loadLive } from '$lib/live.svelte';

	let { children } = $props();

	onMount(() => {
		loadLive();
		const onClick = (e: MouseEvent) => {
			if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
			const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
			if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
			let url: URL;
			try {
				url = new URL(a.href, location.href);
			} catch {
				return;
			}
			if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
			const id = decodeURIComponent(url.hash.slice(1));
			if (id === 'main') return;
			const el = document.getElementById(id);
			if (!el) {
				if (id === 'top') {
					e.preventDefault();
					engine.scrollToY(0);
				}
				return;
			}
			e.preventDefault();
			history.replaceState(null, '', url.pathname + url.search + url.hash);
			engine.goTo(el);
		};
		document.addEventListener('click', onClick);
		return () => document.removeEventListener('click', onClick);
	});
</script>

<Nav />
{@render children()}
<Cursor />
<Palette />
<div class="grain" aria-hidden="true"></div>
