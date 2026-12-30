<script lang="ts">
	import Icon from './Icon.svelte';

	let {
		href,
		name,
		label = 'Next project',
		ariaLabel,
		btn = 'Open'
	}: { href: string; name: string; label?: string; ariaLabel?: string; btn?: string } = $props();
</script>

<a class="p-next" {href} aria-label={ariaLabel ?? `Next project: ${name}`}>
	<div class="wrap">
		<div>
			<span class="mono"><Icon name="arrow" />{label}</span>
			<span class="p-next-name">{name}</span>
		</div>
		<span class="btn"><Icon name="arrow" />{btn} {name}</span>
	</div>
</a>
