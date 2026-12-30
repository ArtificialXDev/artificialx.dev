<script lang="ts">
	import { STORY } from '$lib/data';
	import { repoCommits, repoVersion, fmtNum } from '$lib/live.svelte';
	import ProjectHero from '$lib/components/ProjectHero.svelte';
	import Story from '$lib/components/Story.svelte';
	import ProjectInside from '$lib/components/ProjectInside.svelte';
	import EssenceDemo from '$lib/components/EssenceDemo.svelte';
	import NextProject from '$lib/components/NextProject.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Icon from '$lib/components/Icon.svelte';

	const lead =
		'A rebranded, extended fork of EssentialsX for Paper and Spigot. 160+ commands, a built-in GUI, native target selectors, holograms and addons.';
	const para1 =
		'Essence is a rebranded, extended fork of the EssentialsX plugin suite for Paper and Spigot. One plugin, modules, packages, commands, permissions under essence.*, configuration and messages: 160+ commands covering homes, warps, kits, economy, moderation, chat and spawn control.';
	const para2 =
		'On top of the upstream feature set it adds AntiBuild, Chat, GeoIP and Protect in the core plugin, a Discord addon with account linking, an XMPP addon, native target selectors, a built-in GUI for every command, upgraded sudo, holograms with PlaceholderAPI and persistent warnings. Essence is a derivative of EssentialsX, licensed GPL-3.0-or-later, and is not affiliated with the EssentialsX project.';
	const inside: [string, string][] = [
		['Native target selectors', ': @a, @p, @r, @s, with filters on Minecraft 1.13+.'],
		['Built-in GUI', ': /essence menu covers every command, permission-aware, with sign prompts, a 30s timeout and confirming clicks.'],
		['Upgraded sudo', ': /sudo runs a command or several, c: sends chat, -s skips the confirmation.'],
		['Holograms', ': floating text with colour codes, placeholders and PlaceholderAPI, stored in holograms.yml.'],
		['NPCs', ': right-clickable NPCs with click commands, permissions and cooldowns.'],
		['Auction house, chest shops and a player market', '.'],
		['Warp menu, punishment history, quests, crates, custom enchants, chat channels, claims and timed ranks', '.'],
		['Addons', ': a Discord addon with account linking and an XMPP addon.'],
		['Persistent warnings', ' in warn.yml, with /warn list and /warn clear.']
	];
</script>

<svelte:head>
	<title>essence · Shahzain Khan</title>
	<meta name="description" content={lead} />
</svelte:head>

<main id="main">
	<ProjectHero
		name="essence"
		subtitle="EssentialsX fork for Paper and Spigot · Java · GPL-3.0"
		{lead}
		badges={[{ label: 'Public' }, { label: repoVersion('essence') }, { label: 'Java' }, { label: 'GPL-3.0-or-later' }]}
		metrics={[
			{ icon: 'commit', value: fmtNum(repoCommits('essence', 2393)), label: 'Commits', count: repoCommits('essence', 2393) },
			{ icon: 'cmd', value: '160+', label: 'Commands' },
			{ icon: 'code', value: '10.0 MB', label: 'of Java' },
			{ icon: 'layers', value: '4', label: 'Core modules added' }
		]}
	/>

	<i id="story" aria-hidden="true"></i>
	<Story id="estory" chapters={STORY.essence} skip="#inside" />

	<ProjectInside
		{para1}
		{para2}
		{inside}
		stack={['Java', 'Paper', 'Spigot', 'EssentialsX (upstream)', 'GPL-3.0-or-later']}
	>
		{#snippet links()}
			<a class="btn solid" href="https://github.com/Unanimous-Inc/essence" target="_blank" rel="noopener"
				><Icon name="external" />github.com/Unanimous-Inc/essence</a
			>
		{/snippet}
	</ProjectInside>

	<div class="wrap">
		<p class="quote-note rv" style="margin-top:clamp(26px,3vw,44px)">
			Essence is a derivative of <a href="https://github.com/EssentialsX/Essentials" target="_blank" rel="noopener"
				>EssentialsX</a
			>, licensed GPL-3.0-or-later, and is not affiliated with the EssentialsX project.
		</p>
	</div>

	<section class="p-sec" id="demo" aria-labelledby="h-demo">
		<div class="wrap">
			<h2 class="p-h2 rv" id="h-demo"><Icon name="zap" />Try the modules<span class="idx">04</span></h2>
			<EssenceDemo />
		</div>
	</section>

	<NextProject href="/vivre" name="vivre" />
</main>
<Footer />
