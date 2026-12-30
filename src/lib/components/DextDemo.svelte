<script lang="ts">
	import { DEXT_CMDS, type Cmd } from '$lib/data';
	import Icon from './Icon.svelte';
	import CmdSearch from './CmdSearch.svelte';

	let picked = $state<Cmd | null>(null);
	let btns = $state<string[]>([]);
	let btnOn = $state<Record<string, boolean>>({});
	let time = $state('00:00');

	function pick(c: Cmd) {
		picked = c;
		btns = (c.btns || 'Run,Info,Help').split(',');
		btnOn = {};
		try {
			time = new Date().toLocaleTimeString('en-GB', {
				timeZone: 'Asia/Karachi',
				hour: '2-digit',
				minute: '2-digit'
			});
		} catch {
			time = '00:00';
		}
	}
</script>

<div class="demo">
	<div class="demo-bar">
		<span class="demo-title"><Icon name="search" />Command search</span
		><span class="demo-note">Preview card, not a real message</span>
	</div>
	<div class="demo-body">
		<CmdSearch
			items={DEXT_CMDS}
			placeholder="Type a command: bank, game, tickets..."
			ariaLabel="Search slash commands"
			metaRight=""
			pickable
			sel={picked?.cmd ?? ''}
			onpick={pick}
		/>
		<div class="dx-card" id="dx-card" aria-live="polite">
			<div class="dx-av" aria-hidden="true">D</div>
			<div class="dx-main">
				<div class="dx-name">
					dexter <span class="dx-bot">Bot</span>
					<span class="dx-time">{picked ? `Today at ${time}` : 'Today'}</span>
				</div>
				{#if picked}
					<p class="dx-desc"><strong>{picked.cmd}</strong> {picked.desc}</p>
					<div class="dx-btns">
						{#each btns as t (t)}
							<button
								class="dx-btn"
								type="button"
								aria-pressed={!!btnOn[t]}
								onclick={() => (btnOn[t] = !btnOn[t])}>{t}</button
							>
						{/each}
					</div>
				{:else}
					<p class="dx-desc">Pick a command above to see its card.</p>
				{/if}
			</div>
		</div>
	</div>
</div>
