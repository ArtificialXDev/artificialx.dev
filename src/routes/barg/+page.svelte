<script lang="ts">
	import { STORY } from '$lib/data';
	import { repoCommits, fmtNum } from '$lib/live.svelte';
	import ProjectHero from '$lib/components/ProjectHero.svelte';
	import Story from '$lib/components/Story.svelte';
	import ProjectInside from '$lib/components/ProjectInside.svelte';
	import RuleBuilder from '$lib/components/RuleBuilder.svelte';
	import NextProject from '$lib/components/NextProject.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Icon from '$lib/components/Icon.svelte';

	const lead =
		'Crypto screener, journal and paper-trading desk. Go daemon, Hono on Bun edge, SvelteKit, Postgres 16. Everything traded is simulated.';
	const para1 =
		'barg is a crypto screener, journal and paper-trading desk. A Go daemon, bargd, owns the domain and the demo engine and is the only writer to the database; bargctl talks to it. A Hono edge on Bun serves /api/*, SvelteKit is the UI, and Postgres 16 stores everything. The stack runs from docker compose.';
	const para2 =
		'Everything traded in barg is simulated, and nothing in it is financial advice. The screener fills from the daemon\'s first cycle: it ingests the venues, evaluates the strategy pack and scores what it fetched. The strategy lab runs backtests and walk-forward validation with deflated Sharpe and Bonferroni and Benjamini-Hochberg p-values behind a meta-labelling gate, and a rule lab builds strategies from named rules with grid sweeps and no arbitrary code. Alerts, bots, shared journals and leaderboards sit on top, and the app installs as an offline PWA.';
	const inside: [string, string][] = [
		['Screener and journal', ': venues, tickers and a scoring pass on every cycle.'],
		['Paper trading', ': a demo engine and paper perpetuals. Simulated only.'],
		['Strategy pack', ' scored on the first cycle after boot.'],
		['Backtests and walk-forward validation', ' with deflated Sharpe and Bonferroni and Benjamini-Hochberg p-values.'],
		['Meta-labelling gate', '.'],
		['Rule lab', ': strategies built from named rules with grid sweeps, no arbitrary code.'],
		['Alerts and bots', '.'],
		['Community layer', ': shared journals and leaderboards.'],
		['Installable offline PWA', '.']
	];
</script>

<svelte:head>
	<title>Barg · Shahzain Khan</title>
	<meta name="description" content={lead} />
</svelte:head>

<main id="main">
	<ProjectHero
		name="Barg"
		subtitle="Crypto screener, journal and paper-trading desk · Go · SvelteKit"
		{lead}
		badges={[{ label: 'Private' }, { label: 'Go' }, { label: 'TypeScript' }]}
		metrics={[
			{ icon: 'commit', value: fmtNum(repoCommits('Barg', 825)), label: 'Commits', count: repoCommits('Barg', 825) },
			{ icon: 'code', value: '4.65 MB', label: 'of Go' },
			{ icon: 'code', value: '1.60 MB', label: 'of TypeScript' },
			{ icon: 'box', value: 'PG 16', label: 'Postgres' }
		]}
	/>

	<i id="story" aria-hidden="true"></i>
	<Story id="bstory" chapters={STORY.barg} skip="#inside" />

	<ProjectInside
		{para1}
		{para2}
		{inside}
		stack={['Go', 'bargd', 'bargctl', 'Hono on Bun', 'SvelteKit', 'TypeScript', 'Postgres 16', 'Docker Compose']}
	>
		{#snippet links()}
			<span class="badge priv"><Icon name="lock" />Private repository</span>
		{/snippet}
	</ProjectInside>

	<section class="p-sec" id="demo" aria-labelledby="h-demo">
		<div class="wrap">
			<h2 class="p-h2 rv" id="h-demo"><Icon name="zap" />Rule builder<span class="idx">04</span></h2>
			<RuleBuilder />
		</div>
	</section>

	<NextProject href="/tandem" name="Tandem" />
</main>
<Footer />
