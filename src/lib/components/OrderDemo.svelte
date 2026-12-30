<script lang="ts">
	import { pad2 } from '$lib/engine';

	type Kind = 'main' | 'side' | 'recap' | 'retell' | 'undated';
	type Entry = { id: string; title: string; kind: Kind; year: number; anchor: string | null };
	const entries: Entry[] = [
		{ id: 'M1', title: 'Main line, first release', kind: 'main', year: 2013, anchor: null },
		{ id: 'M2', title: 'Main line, sequel', kind: 'main', year: 2015, anchor: null },
		{ id: 'S1', title: 'Side story', kind: 'side', year: 2014, anchor: 'M1' },
		{ id: 'R1', title: 'Recap, a compilation', kind: 'recap', year: 2016, anchor: 'M2' },
		{ id: 'T1', title: 'Retelling of M1', kind: 'retell', year: 2018, anchor: 'M1' },
		{ id: 'M3', title: 'Main line, third release', kind: 'main', year: 2019, anchor: null },
		{ id: 'U1', title: 'Undated entry', kind: 'undated', year: 0, anchor: null }
	];
	const roleLabel: Record<Kind, string> = {
		main: 'Main line',
		side: 'Side story',
		recap: 'Recap',
		retell: 'Retelling',
		undated: 'Undated'
	};

	let filler = $state(false);
	let swap = $state(false);

	function subFor(e: Entry) {
		if (e.kind === 'main') return 'Release order, starting with the earliest dated entry';
		if (e.kind === 'side') return 'Anchored after ' + e.anchor + (filler ? ', flagged filler, safe to skip' : '');
		if (e.kind === 'recap') return 'Safe to skip, summary or compilation';
		if (e.kind === 'retell') return swap ? 'Read instead of ' + e.anchor : 'Alternative, marked to read instead';
		return 'Undated, placed after the dated entries';
	}

	const out = $derived.by(() => {
		const mains = entries.filter((e) => e.kind === 'main').sort((a, b) => a.year - b.year);
		const list: { e: Entry; dim: boolean }[] = [];
		let swapped = false;
		for (const m of mains) {
			if (swap && !swapped && m.id === 'M1') {
				const t = entries.find((e) => e.id === 'T1');
				if (t) list.push({ e: t, dim: false });
				swapped = true;
				list.push({ e: m, dim: true });
			} else list.push({ e: m, dim: false });
			for (const s of entries.filter((s) => s.kind === 'side' && s.anchor === m.id)) list.push({ e: s, dim: false });
			for (const s of entries.filter((s) => s.kind === 'recap' && s.anchor === m.id)) list.push({ e: s, dim: false });
		}
		if (!swap) {
			const t = entries.find((e) => e.id === 'T1');
			if (t) list.push({ e: t, dim: false });
		}
		for (const e of entries.filter((e) => e.kind === 'undated')) list.push({ e, dim: false });
		return list;
	});
</script>

<div class="demo">
	<div class="demo-bar">
		<span class="demo-title">Play</span
		><span class="demo-note">Demo of the rules. Labels are illustrative entries, not AniList series.</span>
	</div>
	<div class="demo-body">
		<div class="ord-demo" id="ord-demo">
			<div class="ord-ctl">
				<button class="tog" type="button" aria-pressed={filler} data-ord-filler onclick={() => (filler = !filler)}>
					<span><b>Flag filler</b><small>Side stories marked as filler</small></span
					><span class="tog-pill" aria-hidden="true"></span>
				</button>
				<button class="tog" type="button" aria-pressed={swap} data-ord-swap onclick={() => (swap = !swap)}>
					<span><b>Retelling swap</b><small>Read the retelling instead of the original</small></span
					><span class="tog-pill" aria-hidden="true"></span>
				</button>
				<p class="ord-note quote-note">
					The rules: main line in release order, side stories anchored after the nearest main-line entry, recaps safe
					to skip, a retelling marked to read instead, undated entries last.
				</p>
			</div>
			<ol class="ord-list" data-ord-list aria-live="polite">
				{#each out as o, i (o.e.id)}
					<li class:dim={o.dim}>
						<span class="oi">{pad2(i + 1)}</span>
						<span>
							<span class="ol-t">{o.e.title}{#if filler && o.e.kind === 'side'} <span class="role filler">Filler</span>{/if}</span>
							<span class="ol-s">{subFor(o.e)}</span>
						</span>
						<span class={`role ${o.e.kind}`}>{roleLabel[o.e.kind]}</span>
					</li>
				{/each}
			</ol>
		</div>
	</div>
</div>
