<script lang="ts">
	import { STORY } from '$lib/data';
	import { nRepos, nCommits, fmtNum, repoVersion } from '$lib/live.svelte';
	import { reveal } from '$lib/actions';
	import ProjectHero from '$lib/components/ProjectHero.svelte';
	import Story from '$lib/components/Story.svelte';
	import NextProject from '$lib/components/NextProject.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Icon from '$lib/components/Icon.svelte';

	const lead =
		'From a GitHub account in February 2022 to Unanimous Inc: 18 repositories, 12,534 commits and Tandem v4.13.0.';
	const timeline: { time: string; title: string; body: string; link?: { href: string; label: string } }[] = [
		{ time: '1 Feb 2022', title: 'A GitHub account opens', body: 'The ArtificialXDev account is created.' },
		{ time: '11 Oct 2026', title: 'Unanimous Inc is founded', body: 'The Unanimous-Inc organization is created.' },
		{ time: 'Nov 2026', title: 'loki, essence, infors, dext', body: 'The first repositories out of the org.' },
		{
			time: '6 to 19 Dec 2026',
			title: 'tandem, discord-tdm, Barg, vivre',
			body: 'Tandem on 6 Dec, discord-tdm on 11 Dec, Barg on 16 Dec, vivre on 19 Dec.'
		},
		{
			time: '23 Dec 2026',
			title: 'The Tandem tool stack',
			body: 'packages, bell, spoke, crush, hel, redis-tandem, tandem-treesitter, tandem.nvim, zed-tandem and homebrew-tandem.'
		},
		{
			time: '28 Dec 2026',
			title: 'Where it stands',
			body: '18 repositories, 11 public and 7 private. 12,534 commits. 16 packages. ',
			link: { href: '/tandem', label: 'Tandem' }
		}
	];
</script>

<svelte:head>
	<title>The journey · Shahzain Khan</title>
	<meta name="description" content={lead} />
</svelte:head>

<main id="main">
	<ProjectHero
		name="The journey"
		{lead}
		badges={[{ label: '1 Feb 2022 to 28 Dec 2026', icon: 'clock', kind: 'acc' }, { label: 'Lahore, PK' }]}
		metrics={[
			{ icon: 'commit', value: fmtNum(nCommits(12534)), label: 'Commits', count: nCommits(12534) },
			{ icon: 'layers', value: fmtNum(nRepos(18)), label: 'Repositories', count: nRepos(18) },
			{ icon: 'box', value: '16', label: 'Packages', count: 16 },
			{ icon: 'star', value: repoVersion('tandem'), label: 'Tandem release' }
		]}
		jumps={[
			{ href: '#jstory', icon: 'play', label: 'Story' },
			{ href: '#timeline', icon: 'clock', label: 'Timeline' },
			{ href: '/#work', icon: 'grid', label: 'Work' },
			{ href: '/tandem', icon: 'zap', label: 'Tandem' }
		]}
		backHref="/"
		backLabel="Back to home"
	/>

	<Story id="jstory" chapters={STORY.journey} skip="#timeline" />

	<section class="p-sec" id="timeline" aria-labelledby="h-tl">
		<div class="wrap">
			<h2 class="p-h2 rv" id="h-tl" use:reveal><Icon name="clock" />Timeline<span class="idx">02</span></h2>
			<ol class="tl rv" use:reveal>
				{#each timeline as t (t.time)}
					<li>
						<time>{t.time}</time>
						<div>
							<b>{t.title}</b>
							<p>{t.body}{#if t.link}<a href={t.link.href}>{t.link.label}</a>{/if}.</p>
						</div>
					</li>
				{/each}
			</ol>
			<div class="p-links rv" use:reveal>
				<a class="btn solid" href="/#work"><Icon name="arrow" />See the work</a>
				<a class="btn" href="/tandem"><Icon name="zap" />Open Tandem</a>
			</div>
		</div>
	</section>

	<NextProject href="/tandem" name="Tandem" label="Next" ariaLabel="Next: Tandem" />
</main>
<Footer />
