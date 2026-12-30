<script lang="ts">
	import type { Cmd } from '$lib/data';
	import Icon from './Icon.svelte';

	let {
		items,
		placeholder,
		ariaLabel,
		metaRight,
		pickable = false,
		sel = '',
		onpick
	}: {
		items: Cmd[];
		placeholder: string;
		ariaLabel: string;
		metaRight: string;
		pickable?: boolean;
		sel?: string;
		onpick?: (c: Cmd) => void;
	} = $props();

	let q = $state('');
	const needle = $derived(q.trim().toLowerCase());
	const hit = (c: Cmd) => !needle || (pickable ? c.cmd : `${c.cmd} ${c.desc}`).toLowerCase().includes(needle);
	const count = $derived(items.filter(hit).length);
</script>

<div data-search>
	<div class="search-box">
		<Icon name="search" /><input
			type="search"
			{placeholder}
			aria-label={ariaLabel}
			autocomplete="off"
			spellcheck="false"
			bind:value={q}
		/>
	</div>
	<ul class="cmds" role="list">
		{#each items as c (c.cmd)}
			{@const on = hit(c)}
			{#if pickable}
				<li class="cmd dx" class:sel={sel === c.cmd} data-cmd={c.cmd} data-desc={c.desc} data-btn={c.btns} hidden={!on}>
					<button class="cmd-hit" type="button" onclick={() => onpick?.(c)}>
						<code>{c.cmd}</code><span>{c.desc}</span><small>{c.tag}</small>
					</button>
				</li>
			{:else}
				<li class="cmd" data-cmd={`${c.cmd} ${c.desc}`} hidden={!on}>
					<code>{c.cmd}</code><span>{c.desc}</span><small>{c.tag}</small>
				</li>
			{/if}
		{/each}
	</ul>
	<p class="search-meta">
		<span data-search-count>{count} of {items.length} commands</span><span>{metaRight}</span>
	</p>
</div>
