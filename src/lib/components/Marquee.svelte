<script lang="ts">
	let { items, rev = false }: { items: string[]; rev?: boolean } = $props();
</script>

<div class="marquee" class:rev aria-hidden="true">
	<div class="mq-track">
		{#each [0, 1] as g (g)}
			<div class="mq-grp">
				{#each items as it, i (i)}
					<span>{it}</span><b></b>
				{/each}
			</div>
		{/each}
	</div>
</div>
