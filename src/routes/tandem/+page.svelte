<script lang="ts">
	import { STORY, SATELLITES } from '$lib/data';
	import { repoCommits, repoVersion, fmtNum } from '$lib/live.svelte';
	import { fmtInt as num } from '$lib/engine';
	import { reveal } from '$lib/actions';
	import ProjectHero from '$lib/components/ProjectHero.svelte';
	import Story from '$lib/components/Story.svelte';
	import ProjectInside from '$lib/components/ProjectInside.svelte';
	import CodeRunner from '$lib/components/CodeRunner.svelte';
	import NextProject from '$lib/components/NextProject.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Icon from '$lib/components/Icon.svelte';

	const lead = 'A TypeScript-flavoured language that compiles to native code. One binary, no VM.';
	const para1 =
		'Tandem is a small, TypeScript-flavoured language that compiles to native code. The compiler and the runtime are both written in C, and the runtime (values, strings, arrays, closures, classes, coroutines, promises and the event loop) is linked into every program. <strong>One binary, no VM.</strong>';
	const para2 =
		'The build side lives beside it: loki works out what to rebuild, in parallel, and packages is the catalog it resolves against, 16 packages with every tarball hash-verified in CI. A tree-sitter grammar drives the Neovim and Zed plugins, and tools like bell, spoke and redis-tandem are written in Tandem itself. v4.13.0 is MIT licensed and installs with one command on Linux x86-64, macOS arm64 and macOS Intel.';
	const inside: [string, string][] = [
		['Compiler and runtime in C', ': 5.1 MB of C source, linked into every program.'],
		['Native output', ': the compiler emits native code, no VM to ship.'],
		['loki and packages', ': parallel rebuilds against 16 hash-verified packages.'],
		['bell and spoke', ': a Tandem terminal UI and the core unix tools in Tandem.'],
		['redis-tandem and discord-tdm', ': a Redis client and a Discord library in Tandem.'],
		['hel', ': a confined JavaScript sandbox with capability-only host calls.'],
		['crush', ': a universal lossless compressor with LZ + BWT engines.'],
		['Editors', ': a tree-sitter grammar for Neovim and Zed.'],
		['Release', ': v4.13.0, MIT, Linux x86-64, macOS arm64 and macOS Intel.']
	];
</script>

<svelte:head>
	<title>Tandem · Shahzain Khan</title>
	<meta name="description" content={lead} />
</svelte:head>

<main id="main">
	<ProjectHero
		name="Tandem"
		subtitle={`${repoVersion('tandem')} · MIT · compiler and runtime in C`}
		{lead}
		badges={[{ label: 'Public' }, { label: repoVersion('tandem') }, { label: 'MIT' }, { label: 'C' }]}
		metrics={[
			{ icon: 'commit', value: fmtNum(repoCommits('tandem', 2213)), label: 'Commits', count: repoCommits('tandem', 2213) },
			{ icon: 'code', value: '5.1 MB', label: 'of C source' },
			{ icon: 'box', value: '16', label: 'Packages', count: 16 },
			{ icon: 'star', value: repoVersion('tandem'), label: 'Current release' }
		]}
	/>

	<i id="story" aria-hidden="true"></i>
	<Story id="tstory" chapters={STORY.tandem} skip="#inside" />

	<ProjectInside {para1} {para2} {inside} stack={['C', 'Tandem', 'Tree-sitter', 'Neovim', 'Zed', 'Homebrew']}>
		{#snippet links()}
			<a class="btn solid" href="https://github.com/Unanimous-Inc/tandem" target="_blank" rel="noopener"
				><Icon name="external" />github.com/Unanimous-Inc/tandem</a
			><a class="btn" href="/tandem#demo"><Icon name="play" />Run the code</a>
		{/snippet}
	</ProjectInside>

	<section class="p-sec" id="ecosystem" aria-labelledby="h-eco">
		<div class="wrap">
			<h2 class="p-h2 rv" id="h-eco" use:reveal><Icon name="layers" />Ecosystem<span class="idx">03</span></h2>
			<p class="lede rv" style="margin-top:14px" use:reveal>
				Nine satellite repositories built around Tandem, from the package manager to the terminal UI.
			</p>
			<ul class="eco rv" role="list" style="margin-top:26px" use:reveal>
				{#each SATELLITES as s (s.name)}
					<li class="eco-i">
						<div class="eco-top">
							{#if s.access === 'Public'}
								<a class="eco-name" href={`https://github.com/Unanimous-Inc/${s.name}`} target="_blank" rel="noopener"
									>{s.name}</a
								>
							{:else}
								<span class="eco-name">{s.name}</span>
							{/if}
							{#if repoVersion(s.name)}<span class="eco-ver">{repoVersion(s.name)}</span>{/if}
							<span class={s.access === 'Public' ? 'tag' : 'tag is-priv'}>{s.access}</span>
						</div>
						<p class="eco-meta"><Icon name="commit" />{num(s.commits)} commits · {s.lang}</p>
						<p class="eco-line">{s.line}</p>
					</li>
				{/each}
			</ul>
			<div class="install-line rv" use:reveal>
				<b aria-hidden="true">$</b>curl -fsSL https://github.com/Unanimous-Inc/tandem/releases/latest/download/install.sh |
				sh
			</div>
			<ul class="plats rv" role="list" use:reveal>
				<li><Icon name="terminal" />Linux x86-64</li>
				<li><Icon name="terminal" />macOS arm64</li>
				<li><Icon name="terminal" />macOS Intel</li>
			</ul>
		</div>
	</section>

	<section class="p-sec" id="demo" aria-labelledby="h-demo">
		<div class="wrap">
			<h2 class="p-h2 rv" id="h-demo" use:reveal><Icon name="zap" />Run the code<span class="idx">04</span></h2>
			<CodeRunner />
		</div>
	</section>

	<NextProject href="/dext" name="dext" />
</main>
<Footer />
