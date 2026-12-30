<script lang="ts">
	import Counter from './Counter.svelte';
	import Icon from './Icon.svelte';
	import { reveal } from '$lib/actions';

	type Metric = { icon: string; value: string; label: string; count?: number };
	type Badge = { label: string; icon?: string; kind?: string };
	type Jump = { href: string; icon: string; label: string };

	let {
		name,
		subtitle = '',
		lead,
		badges = [],
		metrics,
		jumps,
		backHref = '/#work',
		backLabel = 'Back to Work'
	}: {
		name: string;
		subtitle?: string;
		lead: string;
		badges?: Badge[];
		metrics: Metric[];
		jumps?: Jump[];
		backHref?: string;
		backLabel?: string;
	} = $props();

	const defaultJumps: Jump[] = [
		{ href: '#story', icon: 'play', label: 'Story' },
		{ href: '#inside', icon: 'book', label: 'Inside' },
		{ href: '#demo', icon: 'zap', label: 'Try it' },
		{ href: '#stack', icon: 'layers', label: 'Stack' }
	];
	const jumpList = $derived(jumps ?? defaultJumps);
	const badgeClass = (b: Badge) => b.kind ?? (b.label === 'Private' ? 'priv' : b.label.startsWith('v') ? 'acc' : '');
</script>

<header class="p-hero">
	<span class="p-hero-ghost" aria-hidden="true">{name}</span>
	<div class="p-hero-in">
		<a class="p-back" href={backHref}><Icon name="arrow-left" />{backLabel}</a>
		<div class="p-meta tag-row">
			{#each badges as b (b.label)}
				<span class={`badge ${badgeClass(b)}`}>{#if b.icon}<Icon name={b.icon} />{/if}{b.label}</span>
			{/each}
		</div>
		<h1 class="p-name">{name}</h1>
		<p class="p-lead">{lead}</p>
		{#if subtitle}<p class="tok" style="margin-top:10px">{subtitle}</p>{/if}
		<ul class="p-metrics" role="list">
			{#each metrics as m (m.label)}
				<li class="stat rv" use:reveal>
					<span class="stat-n"
						><Icon name={m.icon} />{#if m.count !== undefined}<Counter to={m.count} />{:else}{m.value}{/if}</span
					>
					<span class="stat-l">{m.label}</span>
				</li>
			{/each}
		</ul>
		<nav class="p-jump" aria-label="On this page">
			{#each jumpList as j (j.href)}
				<a href={j.href}><Icon name={j.icon} />{j.label}</a>
			{/each}
		</nav>
	</div>
</header>
