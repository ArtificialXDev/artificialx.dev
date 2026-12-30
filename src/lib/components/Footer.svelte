<script lang="ts">
	import Marquee from './Marquee.svelte';
	import Clock from './Clock.svelte';
	import Icon from './Icon.svelte';

	let { contact = false }: { contact?: boolean } = $props();
	const items = ['Languages', 'Bots', 'Products', 'Tandem 4.13.0', '18 repositories', '12,534 commits', 'Lahore, PK'];
</script>

<footer class="foot" id={contact ? 'contact' : undefined}>
	<div class="foot-mq"><Marquee {items} rev /></div>
	<div class="wrap foot-cta">
		<span class="foot-k">Have a language, a bot or a product in mind?</span>
		<h2 class="foot-t">Tell me what you are building.</h2>
		<a class="mail mag" href="mailto:spandamcpe@gmail.com">spandamcpe@gmail.com</a>
		<div class="foot-links">
			<a class="c-link mag" href="https://github.com/ArtificialXDev" target="_blank" rel="noopener">
				<span class="mono"><Icon name="globe" />GitHub</span><span class="c-val">ArtificialXDev</span>
			</a>
			<a class="c-link mag" href="https://github.com/Unanimous-Inc" target="_blank" rel="noopener">
				<span class="mono"><Icon name="layers" />Org</span><span class="c-val">Unanimous-Inc</span>
			</a>
			<p class="c-loc">
				<span class="mono"><Icon name="clock" />Lahore, PK</span><span class="c-val-m"><Clock /> PKT</span>
			</p>
			<p class="c-loc">
				<span class="mono"><Icon name="pin" />Coordinates</span><span class="c-val-m">31.5204 N 74.3587 E</span>
			</p>
			<p class="foot-top">
				<a href="#top" class="mag"><Icon name="arrow-up" />Back to top</a>
			</p>
		</div>
		<div class="foot-base">
			<span>© 2026 Shahzain Khan</span><span>Lahore, Pakistan</span><span>SvelteKit, prerendered static</span>
		</div>
	</div>
</footer>
