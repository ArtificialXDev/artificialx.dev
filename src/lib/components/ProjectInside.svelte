<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';
	import { reveal } from '$lib/actions';

	let {
		para1,
		para2,
		inside,
		stack,
		links
	}: {
		para1: string;
		para2: string;
		inside: [string, string][];
		stack: string[];
		links?: Snippet;
	} = $props();
</script>

<section class="p-sec" id="inside" aria-labelledby="h-inside">
	<div class="wrap">
		<h2 class="p-h2 rv" id="h-inside"><Icon name="book" />What is inside<span class="idx">02</span></h2>
		<div class="p-cols">
			<div class="p-copy rv" use:reveal>
				<p class="lead">{@html para1}</p>
				<p>{@html para2}</p>
			</div>
			<div class="rv" style="--d:120ms" use:reveal>
				<div id="stack">
					<p class="tile-lbl"><Icon name="layers" />Stack</p>
					<ul class="stack" role="list">
						{#each stack as s (s)}
							<li><Icon name="code" />{s}</li>
						{/each}
					</ul>
					<div class="p-links">{@render links?.()}</div>
				</div>
			</div>
		</div>
		<ul class="inside rv" role="list" use:reveal>
			{#each inside as it (it[0])}
				<li><Icon name="check" /><span><b>{it[0]}</b>{it[1]}</span></li>
			{/each}
		</ul>
	</div>
</section>
