<script lang="ts">
	let { className = '' }: { className?: string } = $props();
	let t = $state('00:00:00');

	$effect(() => {
		const fmt = new Intl.DateTimeFormat('en-GB', {
			timeZone: 'Asia/Karachi',
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: false
		});
		const tick = () => {
			t = fmt.format(new Date());
		};
		tick();
		const id = setInterval(tick, 250);
		return () => clearInterval(id);
	});
</script>

<time class={className}>{t}</time>
