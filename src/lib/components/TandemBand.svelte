<script lang="ts">
	import Icon from './Icon.svelte';
	import { repoVersion } from '$lib/live.svelte';
</script>

<section class="tband" id="tandem" aria-labelledby="h-tband">
	<div class="wrap">
		<h2 class="tband-name" id="h-tband">Tandem <span class="tband-ver">{repoVersion('tandem')}</span></h2>
		<p class="tband-lead">A TypeScript-flavoured language that compiles to native code. One binary, no VM.</p>
		<div class="tband-grid">
			<div><b><Icon name="commit" />2,213</b><span>Commits</span></div>
			<div><b><Icon name="code" />5.1 MB</b><span>of C source</span></div>
			<div><b><Icon name="box" />16</b><span>Packages</span></div>
			<div><b><Icon name="star" />MIT</b><span>License</span></div>
		</div>
		<div class="tband-actions">
			<a class="btn solid mag" href="/tandem"><Icon name="play" />Open the Tandem page</a>
			<a class="btn mag" href="/tandem#demo"><Icon name="terminal" />Run the code</a>
		</div>
	</div>
</section>
