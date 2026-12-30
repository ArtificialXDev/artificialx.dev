<script lang="ts">
	import { page } from '$app/state';
	import { NAV } from '$lib/data';
	import { engine, clamp } from '$lib/engine';
	import { ui } from '$lib/ui.svelte';
	import Icon from './Icon.svelte';
	import Clock from './Clock.svelte';

	const path = $derived(page.url.pathname);
	const routeActive = $derived(
		path === '/journey'
			? 'journey'
			: path === '/tandem'
				? 'tandem'
				: ['/dext', '/essence', '/vivre', '/barg'].includes(path)
					? 'work'
					: ''
	);
	let scrollActive = $state('');
	const active = $derived(routeActive || (path === '/' ? scrollActive : ''));
	let hidden = $state(false);
	let blurred = $state(false);
	let progress = $state(0);
	let menuOpen = $state(false);

	$effect(() => {
		if (path !== '/') return;
		const els = ['work', 'contact']
			.map((id) => document.getElementById(id))
			.filter(Boolean) as HTMLElement[];
		if (!els.length || !('IntersectionObserver' in window)) return;
		const io = new IntersectionObserver(
			(es) => {
				for (const en of es) if (en.isIntersecting) scrollActive = en.target.id;
			},
			{ rootMargin: '-45% 0px -50% 0px', threshold: 0 }
		);
		els.forEach((el) => io.observe(el));
		return () => io.disconnect();
	});

	$effect(() => {
		let lastY = window.scrollY;
		let acc = 0;
		const off = engine.tick(() => {
			const y = window.scrollY;
			const dy = y - lastY;
			lastY = y;
			const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
			progress = clamp(y / max, 0, 1);
			blurred = y > 24;
			if (engine.reduce) {
				hidden = false;
				return;
			}
			acc += dy;
			if (y < 140) {
				hidden = false;
				acc = 0;
			} else if (dy > 2 && acc > 90) {
				hidden = true;
				acc = 0;
				menuOpen = false;
			} else if (dy < -2 && acc < -40) {
				hidden = false;
				acc = 0;
			}
		});
		return off;
	});

	$effect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && menuOpen) menuOpen = false;
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

<a class="skip" href="#main">Skip to content</a>
<div class="prog" id="prog" aria-hidden="true">
	<i style={`transform:scaleX(${progress.toFixed(4)})`}></i>
</div>
<header class="bar" id="bar" class:is-blur={blurred} class:hide={hidden}>
	<div class="bar-in">
		<a class="brand" href="/" aria-label="Shahzain Khan, home">
			<span class="brand-m"><Icon name="spark" /></span>Shahzain Khan
		</a>
		<nav class="nav" aria-label="Primary">
			{#each NAV as n (n.key)}
				<a
					href={n.href}
					data-nav={n.key}
					class="mag"
					class:on={active === n.key}
					aria-current={active === n.key ? 'page' : undefined}
				>
					<span class="sw"><span>{n.label}</span><span aria-hidden="true">{n.label}</span></span>
				</a>
			{/each}
		</nav>
		<div class="bar-right">
			<span class="bar-clock"><span class="ck-city">Lahore</span> <Clock /> PKT</span>
			<button
				class="pal-btn"
				id="pal-btn"
				type="button"
				aria-label="Open command palette"
				onclick={() => (ui.paletteOpen = true)}
			>
				<Icon name="cmd" /><kbd>Ctrl K</kbd>
			</button>
			<button
				class="menu-btn"
				id="menu-btn"
				type="button"
				aria-expanded={menuOpen}
				aria-controls="menu"
				onclick={() => (menuOpen = !menuOpen)}
			>
				Menu<span class="menu-ico" aria-hidden="true"><i></i><i></i></span>
			</button>
		</div>
	</div>
</header>
<div class="menu" id="menu" class:open={menuOpen} aria-hidden={!menuOpen}>
	<div class="menu-in">
		{#each NAV as n, i (n.key)}
			<a href={n.href} class:on={active === n.key} onclick={() => (menuOpen = false)}>
				{n.label}<span>{String(i + 1).padStart(2, '0')}</span>
			</a>
		{/each}
		<p class="menu-foot mono"><span>Lahore, PK</span></p>
	</div>
</div>
