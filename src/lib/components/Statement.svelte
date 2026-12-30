<script lang="ts">
	import Counter from './Counter.svelte';
	import Icon from './Icon.svelte';
	import { reveal } from '$lib/actions';
	import { nRepos, nCommits, nPublic, fmtNum } from '$lib/live.svelte';
</script>

<section class="section intro" id="statement" aria-labelledby="h-intro">
	<div class="wrap">
		<h2 class="statement rv" id="h-intro" use:reveal>
			I'm Shahzain Khan. I'm 15, I live in Lahore, and I'm the <em>founder and CTO</em> of Unanimous Inc. Since 11
			October 2026 the org has grown to {fmtNum(nRepos(18))} repositories and {fmtNum(nCommits(12534))} commits. The flagship is <em>Tandem</em>, a
			language that compiles to native code, with a compiler and runtime in C.
		</h2>
		<p class="intro-note rv" style="--d:120ms" use:reveal>
			Every row below is a repository from the Unanimous-Inc org, with its commit count, primary language and
			visibility on 28 December 2026. Private repositories are named, not linked.
		</p>
		<ul class="stats" role="list">
			<li class="stat rv" use:reveal>
				<span class="stat-n"><Icon name="layers" /><Counter to={nRepos(18)} /></span><span class="stat-l">Repositories</span>
			</li>
			<li class="stat rv" style="--d:90ms" use:reveal>
				<span class="stat-n"><Icon name="commit" /><Counter to={nCommits(12534)} /></span><span class="stat-l">Commits</span>
			</li>
			<li class="stat rv" style="--d:180ms" use:reveal>
				<span class="stat-n"><Icon name="box" /><Counter to={16} /></span><span class="stat-l">Packages</span>
			</li>
			<li class="stat rv" style="--d:270ms" use:reveal>
				<span class="stat-n"><Icon name="unlock" /><Counter to={nPublic(11)} /></span><span class="stat-l">Public repositories</span>
			</li>
		</ul>
	</div>
</section>
