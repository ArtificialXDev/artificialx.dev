<script lang="ts">
	import { reveal } from '$lib/actions';
	import Icon from './Icon.svelte';
	import { repoVersion } from '$lib/live.svelte';
</script>

<section class="teaser" id="journey-teaser" aria-labelledby="h-teaser">
	<span class="ghost" aria-hidden="true">2022</span>
	<div class="wrap teaser-in">
		<div class="rv" use:reveal>
			<span class="teaser-k">Since 1 February 2022</span>
			<h2 class="teaser-t" id="h-teaser">From one GitHub account to Unanimous Inc.</h2>
			<p class="teaser-d">
				1 February 2022 the account opens. 11 October 2026 Unanimous Inc is founded. 78 days later: 18 repositories,
				12,534 commits and Tandem {repoVersion('tandem')}.
			</p>
		</div>
		<a class="btn solid mag rv" href="/journey" style="--d:120ms" use:reveal
			><Icon name="clock" />Walk the journey<Icon name="arrow" /></a
		>
	</div>
</section>
