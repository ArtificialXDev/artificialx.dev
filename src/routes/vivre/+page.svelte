<script lang="ts">
	import { STORY } from '$lib/data';
	import { repoCommits, fmtNum } from '$lib/live.svelte';
	import ProjectHero from '$lib/components/ProjectHero.svelte';
	import Story from '$lib/components/Story.svelte';
	import ProjectInside from '$lib/components/ProjectInside.svelte';
	import OrderDemo from '$lib/components/OrderDemo.svelte';
	import NextProject from '$lib/components/NextProject.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Icon from '$lib/components/Icon.svelte';

	const lead =
		'Watch-order and reading-order engine over real AniList data: every entry, why it sits where it does, and where you left off.';
	const para1 =
		'Vivre tells you the order to watch or read something in, with the reason for each step: every entry, why it sits where it does, and where you left off, on top of real AniList data.';
	const para2 =
		'The order engine is plain TypeScript with no framework inside it: no clock, no randomness, no environment. The same relation graph powers reading order for manga, manhwa, manhua and light novels. Next 16.5.3, React 19.3.1, Tailwind 4.3.5, Postgres through drizzle with 61 SQL migrations, better-auth with passkeys, Vitest 5.1.2.';
	const inside: [string, string][] = [
		['Watch order', ': main line in release order, side stories anchored, retellings and recaps marked, undated entries noted.'],
		['Reading order', ': manga, manhwa, manhua and light novels from the same relation graph.'],
		['Home feed and airing calendar', ' built from AniList airing schedules.'],
		['Library board, search and discover', ', stats and an installable PWA.'],
		['Rewatch, shared lists, captains and the ballot', ', and following readers.'],
		['Import, export and print', '.'],
		['Signed-in dashboard', ': timeline, lists, votes and reminders.'],
		['Passkey sign in', ' through better-auth.']
	];
</script>

<svelte:head>
	<title>vivre · Shahzain Khan</title>
	<meta name="description" content={lead} />
</svelte:head>

<main id="main">
	<ProjectHero
		name="vivre"
		subtitle="Watch-order and reading-order engine · Next 16.5.3 · Postgres"
		{lead}
		badges={[{ label: 'Private' }, { label: 'TypeScript' }, { label: 'Next 16.5.3' }]}
		metrics={[
			{ icon: 'commit', value: fmtNum(repoCommits('vivre', 1608)), label: 'Commits', count: repoCommits('vivre', 1608) },
			{ icon: 'box', value: '61', label: 'SQL migrations' },
			{ icon: 'code', value: '10.0 MB', label: 'of TypeScript' },
			{ icon: 'book', value: '4', label: 'Print formats' }
		]}
	/>

	<i id="story" aria-hidden="true"></i>
	<Story id="vstory" chapters={STORY.vivre} skip="#inside" />

	<ProjectInside
		{para1}
		{para2}
		{inside}
		stack={['Next 16.5.3', 'React 19.3.1', 'Tailwind 4.3.5', 'TypeScript', 'Postgres', 'drizzle-orm', 'better-auth', 'Vitest 5.1.2', 'Bun']}
	>
		{#snippet links()}
			<span class="badge priv"><Icon name="lock" />Private repository</span>
		{/snippet}
	</ProjectInside>

	<section class="p-sec" id="demo" aria-labelledby="h-demo">
		<div class="wrap">
			<h2 class="p-h2 rv" id="h-demo"><Icon name="zap" />Demo of the rules<span class="idx">04</span></h2>
			<OrderDemo />
		</div>
	</section>

	<NextProject href="/barg" name="Barg" />
</main>
<Footer />
