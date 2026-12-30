<script lang="ts">
	import { icons } from '$lib/icons';
	let { name, class: cls = '' }: { name: string; class?: string } = $props();
</script>

<svg class="ico {cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{@html icons[name] ?? ''}</svg>
