<script lang="ts">
	import Splash from '$lib/components/Splash.svelte';
	import Hero from '$lib/components/Hero.svelte';
	import Marquee from '$lib/components/Marquee.svelte';
	import Statement from '$lib/components/Statement.svelte';
	import Bento from '$lib/components/Bento.svelte';
	import Work from '$lib/components/Work.svelte';
	import JourneyTeaser from '$lib/components/JourneyTeaser.svelte';
	import TandemBand from '$lib/components/TandemBand.svelte';
	import LetsTalk from '$lib/components/LetsTalk.svelte';
	import Footer from '$lib/components/Footer.svelte';

	const marquee = [
		'Tandem 4.13.0',
		'2,213 commits',
		'12,534 commits total',
		'18 repositories',
		'5.1 MB of C',
		'16 packages',
		'Compiles to native, no VM'
	];
</script>

<svelte:head>
	<title>Shahzain Khan · Founder and CTO, Unanimous Inc</title>
	<meta
		name="description"
		content="Shahzain Khan, 15, Lahore. Founder and CTO of Unanimous Inc. Tandem, a language that compiles to native code, and 18 repositories with 12,534 commits."
	/>
</svelte:head>

<Splash />
<main id="main">
	<Hero />
	<Marquee items={marquee} />
	<Statement />
	<Bento />
	<Work />
	<JourneyTeaser />
	<TandemBand />
	<LetsTalk />
</main>
<Footer contact />
