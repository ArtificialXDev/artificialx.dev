<script lang="ts">
	import Counter from './Counter.svelte';
	import Clock from './Clock.svelte';
	import DotField from './DotField.svelte';
	import Icon from './Icon.svelte';
	import { LANGS } from '$lib/data';
	import { nRepos, nCommits, nPublic, repoCommits, repoVersion, fmtNum } from '$lib/live.svelte';
	import { reveal, tilt } from '$lib/actions';
</script>

<section class="section" id="glance" aria-labelledby="h-glance">
	<span class="ghost" aria-hidden="true">GLANCE</span>
	<div class="wrap">
		<div class="sec-head rv" use:reveal>
			<h2 class="sec-title h-mid" id="h-glance">At a glance</h2>
		</div>
		<div class="bento">
			<div class="tile tile-code rv" use:reveal use:tilt>
				<span class="tile-lbl"><Icon name="code" />Code</span>
				<p class="tile-big">Eight languages I ship in.</p>
				<ul class="chips" role="list">
					{#each LANGS as l (l)}
						<li class="chip"><Icon name="code" />{l}</li>
					{/each}
				</ul>
			</div>
			<div class="tile tile-lahore rv" style="--d:80ms" use:reveal use:tilt>
				<span class="tile-lbl"><Icon name="pin" />Lahore, PK</span>
				<div>
					<div class="tile-clock"><Clock /></div>
					<p class="mono" style="margin-top:8px">PKT · UTC+5 · 31.5204 N 74.3587 E</p>
				</div>
			</div>
			<div class="tile tile-numbers rv" style="--d:120ms" use:reveal use:tilt>
				<span class="tile-lbl"><Icon name="grid" />Numbers</span>
				<ul class="tile-nums" role="list">
					<li><b><Icon name="layers" /><Counter to={nRepos(18)} /></b><span>Repositories</span></li>
					<li><b><Icon name="commit" /><Counter to={nCommits(12534)} /></b><span>Commits</span></li>
					<li><b><Icon name="unlock" /><Counter to={nPublic(11)} /></b><span>Public</span></li>
					<li><b><Icon name="box" /><Counter to={16} /></b><span>Packages</span></li>
				</ul>
			</div>
			<div class="tile tile-tandem rv" use:reveal use:tilt>
				<span class="tile-lbl"><Icon name="zap" />Flagship</span>
				<p class="tile-big">Tandem {repoVersion('tandem')}</p>
				<p class="mono tile-meta">{fmtNum(repoCommits('tandem', 2213))} commits · 5.1 MB of C · 16 packages · MIT</p>
				<a class="tile-go" href="/tandem">Open the Tandem page<Icon name="arrow" /></a>
			</div>
			<div class="tile tile-now rv" style="--d:80ms" use:reveal use:tilt>
				<span class="tile-lbl"><Icon name="clock" />Now</span>
				<p class="tile-big">Building Tandem and its tools at Unanimous Inc.</p>
				<p class="mono">Lahore · 2026</p>
			</div>
			<div class="tile tile-find rv" style="--d:120ms" use:reveal use:tilt>
				<span class="tile-lbl"><Icon name="globe" />Find me</span>
				<div class="tile-links">
					<a href="https://github.com/ArtificialXDev" target="_blank" rel="noopener"
						>GitHub<span class="c-val">ArtificialXDev</span><Icon name="external" /></a
					>
					<a href="https://github.com/Unanimous-Inc" target="_blank" rel="noopener"
						>Org<span class="c-val">Unanimous-Inc</span><Icon name="external" /></a
					>
					<a href="mailto:spandamcpe@gmail.com">Email<span class="c-val">spandamcpe@gmail.com</span><Icon name="mail" /></a>
				</div>
			</div>
			<div class="tile tile-motion rv" aria-hidden="true" use:reveal>
				<span class="tile-lbl"><Icon name="spark" />Field</span>
				<DotField />
			</div>
		</div>
	</div>
</section>
