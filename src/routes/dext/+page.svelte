<script lang="ts">
	import { STORY } from '$lib/data';
	import { repoCommits, repoVersion, fmtNum } from '$lib/live.svelte';
	import ProjectHero from '$lib/components/ProjectHero.svelte';
	import Story from '$lib/components/Story.svelte';
	import ProjectInside from '$lib/components/ProjectInside.svelte';
	import DextDemo from '$lib/components/DextDemo.svelte';
	import NextProject from '$lib/components/NextProject.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Icon from '$lib/components/Icon.svelte';

	const lead =
		'Sharded Discord bot on Bun and discord.js v14. Postgres, Redis, durable job queue, 41 top-level slash commands, 443 invokable routes.';
	const para1 =
		'dexter is a sharded Discord bot written in TypeScript on Bun and discord.js v14. Postgres, through Drizzle, holds the state; Redis holds what has to be fast; a durable job queue with a reaper runs background work; and a worker pool renders canvas cards off the main thread.';
	const para2 =
		'It covers a whole server: economy, bank, crafting, market, pets, farming, 21 games, music, rank cards, achievements, counting channels, moderation and automod, verification, tickets with self-contained HTML transcripts, analytics, quests, invite tracking, modmail, RSS and a roles shop. A Prometheus /metrics endpoint, /healthz and an authenticated web dashboard keep it operable, and every message ships in six languages.';
	const inside: [string, string][] = [
		['Economy and bank', ': a per-guild wallet with a ledger and an idempotent applyMoney path; savings earn 1% daily interest.'],
		['Market', ': a 5% fee on a confirmed sale and 24h escrow until a listing sells, is cancelled or expires.'],
		['Crafting, pets and farming', ': recipes from materials, a starter pet, crops that grow and pay out.'],
		['21 games', ': poker, blackjack, chess, UNO, wordle, trivia, hangman and more.'],
		['Music', ': queue, playlists, lyrics, filters and vote skip.'],
		['Progression', ': rank canvas cards, achievements, quests, seasonal boards, streaks and voice XP.'],
		['Moderation and automod', ': bans, mutes, warnings, lockdown and invite, link, mention, caps and duplicate filters.'],
		['Verification', ': a 6-character code and alt-account screening with salted HMAC hashes.'],
		['Tickets', ': open, close, transfer, HTML transcripts, star ratings and staff timing.'],
		['Operations', ': Postgres job queue with a reaper, canvas render pool, /healthz, Prometheus /metrics, authenticated dashboard.'],
		['Locales', ': en, ur, es, fr, de, pt, with a per-guild locale that falls back to en.']
	];
</script>

<svelte:head>
	<title>dext · Shahzain Khan</title>
	<meta name="description" content={lead} />
</svelte:head>

<main id="main">
	<ProjectHero
		name="dext"
		subtitle="dexter · sharded Discord bot · TypeScript"
		{lead}
		badges={[{ label: 'Private' }, { label: repoVersion('dext') }, { label: 'TypeScript' }, { label: 'MIT' }]}
		metrics={[
			{ icon: 'commit', value: fmtNum(repoCommits('dext', 1188)), label: 'Commits', count: repoCommits('dext', 1188) },
			{ icon: 'cmd', value: '41', label: 'top-level slash commands' },
			{ icon: 'layers', value: '443', label: 'invokable routes' },
			{ icon: 'globe', value: '6', label: 'Locales' }
		]}
	/>

	<i id="story" aria-hidden="true"></i>
	<Story id="dstory" chapters={STORY.dext} skip="#inside" />

	<ProjectInside
		{para1}
		{para2}
		{inside}
		stack={['Bun', 'TypeScript', 'discord.js v14', 'Postgres', 'Drizzle', 'Redis', 'Prometheus']}
	>
		{#snippet links()}
			<span class="badge priv"><Icon name="lock" />Private repository</span>
			<span class="badge"><Icon name="star" />MIT</span>
		{/snippet}
	</ProjectInside>

	<section class="p-sec" id="demo" aria-labelledby="h-demo">
		<div class="wrap">
			<h2 class="p-h2 rv" id="h-demo"><Icon name="zap" />Search the commands<span class="idx">04</span></h2>
			<DextDemo />
		</div>
	</section>

	<NextProject href="/essence" name="essence" />
</main>
<Footer />
