<script lang="ts">
	import { ESS_CMDS, SWITCHES } from '$lib/data';
	import Icon from './Icon.svelte';
	import CmdSearch from './CmdSearch.svelte';

	let on = $state<Record<string, boolean>>({});
</script>

<div class="demo" style="margin-bottom:22px">
	<div class="demo-bar">
		<span class="demo-title"><Icon name="layers" />Module switchboard</span
		><span class="demo-note">Every feature is a module in config.yml</span>
	</div>
	<div class="demo-body">
		<p class="lede" style="margin-bottom:14px;font-size:15px">
			A disabled module does not register its commands, listeners or tasks. Toggle one to see what it does.
		</p>
		<div class="switch" role="group" aria-label="Essence modules">
			{#each SWITCHES as s (s.name)}
				<button
					class="sw"
					class:on={!!on[s.name]}
					type="button"
					aria-pressed={!!on[s.name]}
					onclick={() => (on[s.name] = !on[s.name])}
				>
					<span class="sw-top"><b>{s.name}</b><span class="sw-pill" aria-hidden="true"></span></span>
					<span class="sw-fact">{s.fact}</span>
				</button>
			{/each}
		</div>
	</div>
</div>
<div class="demo">
	<div class="demo-bar">
		<span class="demo-title"><Icon name="search" />Command search</span
		><span class="demo-note">{ESS_CMDS.length} commands from the README</span>
	</div>
	<div class="demo-body">
		<CmdSearch
			items={ESS_CMDS}
			placeholder="Type a command: home, warp, warn..."
			ariaLabel="Search Essence commands"
			metaRight="essence: files here. upstream: kept from EssentialsX"
		/>
	</div>
</div>
