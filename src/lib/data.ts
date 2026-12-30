export type Repo = {
	cat: string;
	name: string;
	commits: number;
	lang: string;
	access: 'Public' | 'Private';
	line: string;
	href?: string;
};

export const REPOS: Repo[] = [
	{ cat: 'lang', name: 'tandem', commits: 2213, lang: 'C', access: 'Public', href: '/tandem', line: 'A TypeScript-flavoured language that compiles to native code. One binary, no VM. Compiler and runtime in C (5.1 MB), v4.13.0, MIT.' },
	{ cat: 'lang', name: 'loki', commits: 382, lang: 'Tandem', access: 'Public', line: "The build half of Tandem's package manager: what to rebuild, in parallel." },
	{ cat: 'lang', name: 'packages', commits: 315, lang: 'Tandem', access: 'Public', line: 'The catalog loki resolves against. 16 packages, every tarball hash-verified in CI.' },
	{ cat: 'lang', name: 'bell', commits: 231, lang: 'Python', access: 'Public', line: 'Terminal UI for Tandem: cell grid, diffing writer, layout, widgets.' },
	{ cat: 'lang', name: 'spoke', commits: 169, lang: 'Python', access: 'Private', line: 'grep and core unix tools rewritten in Tandem: one binary, many names, busybox style. GNU-matching grep flags, differential-tested.' },
	{ cat: 'lang', name: 'redis-tandem', commits: 274, lang: 'Tandem', access: 'Public', line: 'Redis client in Tandem: RESP2 and RESP3, pipelining, a pool, transactions, pub/sub. No C client.' },
	{ cat: 'lang', name: 'discord-tdm', commits: 645, lang: 'Python', access: 'Public', line: "Discord bot library for Tandem: guilds, channels, messages, interactions in Tandem's own vocabulary." },
	{ cat: 'lang', name: 'crush', commits: 176, lang: 'Rust', access: 'Private', line: 'Universal lossless compressor, v0.2.0: own container, LZ + BWT engines, bit-exact deflate recompression.' },
	{ cat: 'lang', name: 'hel', commits: 215, lang: 'Python', access: 'Private', line: 'Confined JavaScript sandbox: bytecode VM, capability-only host calls, a run can be suspended, saved as bytes and finished later.' },
	{ cat: 'editors', name: 'tandem-treesitter', commits: 460, lang: 'C', access: 'Public', line: 'Tree-sitter grammar for Tandem, used by the Neovim and Zed plugins.' },
	{ cat: 'editors', name: 'tandem.nvim', commits: 745, lang: 'Lua', access: 'Public', line: "Neovim support for Tandem: tree-sitter highlighting, folding, the language's own formatter and LSP diagnostics." },
	{ cat: 'editors', name: 'zed-tandem', commits: 422, lang: 'Python', access: 'Private', line: 'Tandem support for Zed: grammar, highlighting, folds, outline, diagnostics, hover, go-to-definition, formatting.' },
	{ cat: 'term', name: 'infors', commits: 269, lang: 'Rust', access: 'Public', line: 'Fast, minimal neofetch alternative, on crates.io.' },
	{ cat: 'term', name: 'homebrew-tandem', commits: 4, lang: 'Ruby', access: 'Public', line: 'brew install unanimous-inc/tandem/tandem' },
	{ cat: 'plugins', name: 'essence', commits: 2393, lang: 'Java', access: 'Public', href: '/essence', line: 'Extended fork of EssentialsX for Paper and Spigot. 160+ commands: homes, warps, kits, economy, moderation, chat, spawn control. GPL-3.0.' },
	{ cat: 'plugins', name: 'dext', commits: 1188, lang: 'TypeScript', access: 'Private', href: '/dext', line: 'Sharded Discord bot on Bun and discord.js v14. Postgres, Redis, durable job queue, 41 top-level slash commands, 443 invokable routes.' },
	{ cat: 'web', name: 'vivre', commits: 1608, lang: 'TypeScript', access: 'Private', href: '/vivre', line: 'Watch-order engine over AniList: where to start, what order, filler flags. Next 16.5.3, React 19.3.1, 61 Postgres migrations.' },
	{ cat: 'web', name: 'Barg', commits: 825, lang: 'Go', access: 'Private', href: '/barg', line: 'Crypto screener, journal and paper-trading desk. Go daemon, Hono/Bun edge, SvelteKit, Postgres 16. Everything traded is simulated.' }
];


export const VERSIONS: Record<string, string> = {
	tandem: 'v4.13.0',
	dext: 'v5.0.0',
	essence: 'v1.0.18',
	crush: 'v0.3.1',
	infors: 'v3.0.0',
	'tandem.nvim': 'v0.1.0'
};

export const CATS: { key: string; title: string; icon: string }[] = [
	{ key: 'lang', title: 'Language and runtime', icon: 'layers' },
	{ key: 'editors', title: 'Editors', icon: 'code' },
	{ key: 'term', title: 'Terminal tools', icon: 'terminal' },
	{ key: 'plugins', title: 'Plugins and bots', icon: 'box' },
	{ key: 'web', title: 'Web apps', icon: 'globe' }
];

export const TOTAL_COMMITS = REPOS.reduce((a, r) => a + r.commits, 0);
export const PUBLIC_COUNT = REPOS.filter((r) => r.access === 'Public').length;

export const NAV = [
	{ key: 'work', label: 'Work', href: '/#work' },
	{ key: 'journey', label: 'Journey', href: '/journey' },
	{ key: 'tandem', label: 'Tandem', href: '/tandem' },
	{ key: 'contact', label: 'Contact', href: '/#contact' }
];

export const PALETTE = [
	{ label: 'Work', href: '/#work', group: 'Section' },
	{ label: 'Journey', href: '/journey', group: 'Page' },
	{ label: 'Tandem', href: '/tandem', group: 'Project' },
	{ label: 'dext', href: '/dext', group: 'Project' },
	{ label: 'essence', href: '/essence', group: 'Project' },
	{ label: 'vivre', href: '/vivre', group: 'Project' },
	{ label: 'Barg', href: '/barg', group: 'Project' },
	{ label: 'Contact', href: '/#contact', group: 'Section' }
];

export const CODE_SAMPLE = `class Order {
  items: string[] = [];
  total: f64 = 0;

  add(self: Order, name: string, price: f64): void {
    self.items.push(name);
    self.total += price;
  }

  get count(self: Order): f64 { return self.items.length; }
}

const order = new Order();
order.add("book", 30);
order.add("lamp", 62);
println(order.count + " items, total " + order.total);   // 2 items, total 92`;

export type Eco = { name: string; commits: number; lang: string; access: 'Public' | 'Private'; line: string };
export const SATELLITES: Eco[] = [
	{ name: 'loki', commits: 382, lang: 'Tandem', access: 'Public', line: "The build half of Tandem's package manager: what to rebuild, in parallel." },
	{ name: 'packages', commits: 315, lang: 'Tandem', access: 'Public', line: 'The catalog loki resolves against. 16 packages, every tarball hash-verified in CI.' },
	{ name: 'bell', commits: 231, lang: 'Python', access: 'Public', line: 'Terminal UI for Tandem: cell grid, diffing writer, layout, widgets.' },
	{ name: 'spoke', commits: 169, lang: 'Python', access: 'Private', line: 'grep and core unix tools rewritten in Tandem: one binary, many names, busybox style.' },
	{ name: 'redis-tandem', commits: 274, lang: 'Tandem', access: 'Public', line: 'Redis client in Tandem: RESP2 and RESP3, pipelining, a pool, transactions, pub/sub.' },
	{ name: 'discord-tdm', commits: 645, lang: 'Python', access: 'Public', line: 'Discord bot library for Tandem: guilds, channels, messages, interactions.' },
	{ name: 'crush', commits: 176, lang: 'Rust', access: 'Private', line: 'Universal lossless compressor, v0.2.0: own container, LZ + BWT engines, bit-exact deflate recompression.' },
	{ name: 'hel', commits: 215, lang: 'Python', access: 'Private', line: 'Confined JavaScript sandbox: bytecode VM, capability-only host calls, suspend, save, finish later.' },
	{ name: 'homebrew-tandem', commits: 4, lang: 'Ruby', access: 'Public', line: 'brew install unanimous-inc/tandem/tandem' }
];

export type CityKey = 'lahore' | 'london' | 'berlin' | 'dubai' | 'newyork' | 'sf' | 'tokyo' | 'sydney';
export const CITIES: Record<CityKey, { name: string; tz: string; lat: number; lon: number }> = {
	lahore: { name: 'Lahore', tz: 'Asia/Karachi', lat: 31.5204, lon: 74.3587 },
	london: { name: 'London', tz: 'Europe/London', lat: 51.5072, lon: -0.1276 },
	berlin: { name: 'Berlin', tz: 'Europe/Berlin', lat: 52.52, lon: 13.405 },
	dubai: { name: 'Dubai', tz: 'Asia/Dubai', lat: 25.2048, lon: 55.2708 },
	newyork: { name: 'New York', tz: 'America/New_York', lat: 40.7128, lon: -74.006 },
	sf: { name: 'San Francisco', tz: 'America/Los_Angeles', lat: 37.7749, lon: -122.4194 },
	tokyo: { name: 'Tokyo', tz: 'Asia/Tokyo', lat: 35.6762, lon: 139.6503 },
	sydney: { name: 'Sydney', tz: 'Australia/Sydney', lat: -33.8688, lon: 151.2093 }
};
export const CITY_ORDER: CityKey[] = ['lahore', 'london', 'berlin', 'dubai', 'newyork', 'sf', 'tokyo', 'sydney'];

export type Chapter = {
	title: string;
	text: string;
	stat?: string;
	statIcon?: string;
	statLabel: string;
	note?: string;
	art: 'bars' | 'rings' | 'lines' | 'marks' | 'grid' | 'word';
	seed?: number;
	artWord?: string[];
	cap?: string;
	tag?: string;
	rail: string;
};

function lcg(seed: number) {
	let s = seed >>> 0;
	return () => {
		s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
		return s / 4294967296;
	};
}

export function artHtml(c: Chapter): string {
	const r = lcg(c.seed ?? 1);
	if (c.art === 'bars') {
		return (
			'<div class="ga ga-bars">' +
			[34, 58, 44, 82, 62, 96, 50, 72, 40]
				.map((h) => `<i style="--h:${h}%;--o:${(0.35 + 0.65 * r()).toFixed(2)}"></i>`)
				.join('') +
			'</div>'
		);
	}
	if (c.art === 'rings') {
		return (
			'<div class="ga ga-rings">' +
			[100, 78, 56, 34]
				.map((s, i) => `<i style="--s:${s}%;--o:${(0.9 - i * 0.2).toFixed(2)}"></i>`)
				.join('') +
			'</div>'
		);
	}
	if (c.art === 'lines') {
		const xs = [0, 0, 14, 28];
		return (
			'<div class="ga ga-lines">' +
			[72, 46, 90, 30, 64, 52, 84]
				.map((w) => `<i style="--w:${w}%;--x:${xs[Math.floor(r() * 4)]}%;--o:${(0.35 + 0.6 * r()).toFixed(2)}"></i>`)
				.join('') +
			'</div>'
		);
	}
	if (c.art === 'marks') {
		return '<div class="ga ga-marks">' + [8, 28, 52, 74, 92].map((x) => `<i style="--x:${x}%"></i>`).join('') + '</div>';
	}
	if (c.art === 'grid') {
		let out = '';
		for (let i = 0; i < 12; i++) out += `<i style="--o:${(0.3 + 0.6 * r()).toFixed(2)};--o2:${(0.3 + 0.6 * r()).toFixed(2)}"></i>`;
		return '<div class="ga ga-grid">' + out + '</div>';
	}
	const lines = c.artWord ?? ['class Order {', '  items: string[]', '  total: f64', '  add(...)', '  println(...)'];
	return '<div class="ga ga-word">' + lines.map((l) => `<span>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join('') + '</div>';
}

const TANDEM_STORY: Chapter[] = [
	{ title: 'The language', text: 'A <em>TypeScript-flavoured</em> language that compiles to native code. One binary, no VM.', stat: '0', statIcon: 'cpu', statLabel: 'virtual machines', note: 'There is no VM to ship. The output is a native binary with the runtime linked in.', art: 'lines', seed: 3, cap: 'Native, not interpreted', rail: 'Language' },
	{ title: 'The compiler and runtime in C', text: 'The compiler and the runtime are both written in C: 5.1 MB of C source and 2,213 commits. The runtime is linked into every program.', stat: '5.1 MB', statIcon: 'code', statLabel: 'of C source', note: 'Compiler and runtime together. Every link goes through the bundled toolchain for the target.', art: 'bars', seed: 7, cap: 'One binary', rail: 'Compiler & runtime' },
	{ title: 'The build side', text: '<em>loki</em> works out what to rebuild, in parallel. <em>packages</em> is the catalog it resolves against: 16 packages, every tarball hash-verified in CI.', stat: '16', statIcon: 'box', statLabel: 'packages in the catalog', note: 'Every tarball in the catalog is hash-verified in CI before loki resolves it.', art: 'grid', seed: 11, cap: 'loki + packages', rail: 'Build side' },
	{ title: 'The ecosystem written in Tandem', text: '<em>bell</em> is the terminal UI, <em>spoke</em> the unix tools, <em>redis-tandem</em> the Redis client, <em>discord-tdm</em> the Discord library, <em>crush</em> a compressor and <em>hel</em> a confined JavaScript sandbox.', stat: '6', statIcon: 'layers', statLabel: 'tools built around Tandem', note: 'bell, spoke, redis-tandem, discord-tdm, crush and hel.', art: 'rings', seed: 5, cap: 'Built on Tandem', rail: 'Ecosystem' },
	{ title: 'The editors', text: 'A tree-sitter grammar drives the Neovim and Zed plugins: highlighting, folding, the language formatter, LSP diagnostics, hover and go-to-definition.', stat: '3', statIcon: 'code', statLabel: 'editor repositories', note: 'tandem-treesitter, tandem.nvim and zed-tandem.', art: 'word', seed: 2, artWord: ['vim.lsp.enable("tandem")', 'fold, highlight', 'format', 'diagnostics'], cap: 'Neovim + Zed', rail: 'Editors' },
	{ title: 'The reach', text: 'v4.13.0, MIT licensed. Linux x86-64, macOS arm64 and macOS Intel, one install command each, and 16 packages in the catalog.', stat: '2,213', statIcon: 'commit', statLabel: 'commits', note: 'v4.13.0 is the current release. MIT licensed.', art: 'marks', seed: 4, cap: 'v4.13.0 · MIT', rail: 'Reach' }
];

const DEXT_STORY: Chapter[] = [
	{ title: 'The bot', text: 'A sharded Discord bot on <em>Bun</em>, TypeScript and discord.js v14, with Postgres, Redis and a durable job queue behind it.', stat: '1,188', statIcon: 'commit', statLabel: 'commits', note: '1,188 commits on main, MIT licensed.', art: 'bars', seed: 21, cap: 'Bun + discord.js v14', rail: 'The bot' },
	{ title: 'The economy and market', text: 'A per-guild wallet with a ledger and an idempotent applyMoney path. Bank savings earn <em>1% daily interest</em>, and the market charges a <em>5% fee</em> with <em>24h escrow</em>.', stat: '1%', statIcon: 'clock', statLabel: 'daily bank interest', note: 'Bank savings earn 1% daily interest through the bank-interest job. Robbery and spending cannot touch saved coins.', art: 'rings', seed: 22, cap: 'Ledger first', rail: 'Economy & market' },
	{ title: 'The moderation', text: 'Automod rules, counting channels, verification with a 6-character code, and alt-account screening using salted HMAC hashes. Tickets save self-contained HTML transcripts.', stat: '6', statIcon: 'shield', statLabel: 'characters in the verify code', note: 'Verification answers with a 6-character code; alt-account screening compares salted HMAC hashes of banned or kicked members.', art: 'lines', seed: 23, cap: 'Moderation + verification', rail: 'Moderation' },
	{ title: 'The surfaces', text: '41 top-level slash commands covering <em>443 invokable routes</em>, plus 4 message context menus: pets and farming, 21 games, music with playlists, rank canvas cards, achievements, quests, analytics, invites, modmail, RSS and a roles shop.', stat: '443', statIcon: 'cmd', statLabel: 'invokable routes', note: '41 top-level slash commands, 443 invokable routes and 4 message context menus.', art: 'grid', seed: 24, cap: '41 commands', rail: 'Surfaces' },
	{ title: 'The operations', text: 'Postgres holds the durable job queue with a reaper; a worker pool renders canvas cards; Redis keeps state fast. /healthz and Prometheus /metrics watch the box, with an authenticated web dashboard on top.', stat: '2', statIcon: 'slide', statLabel: 'health endpoints', note: '/healthz for liveness and Prometheus /metrics for numbers.', art: 'word', seed: 25, artWord: ['GET /healthz', 'GET /metrics', 'worker pool: canvas', 'job queue + reaper', 'dashboard: authed'], cap: 'Ops', rail: 'Operations' },
	{ title: 'The reach', text: 'Every message ships in six languages: English, Urdu, Spanish, French, German and Portuguese, with a per-guild locale that falls back to English.', stat: '6', statIcon: 'globe', statLabel: 'locales: en, ur, es, fr, de, pt', note: 'A typed message catalogue shipping en, ur, es, fr, de and pt.', art: 'marks', seed: 26, cap: 'en · ur · es · fr · de · pt', rail: 'Reach' }
];

const ESSENCE_STORY: Chapter[] = [
	{ title: 'The fork', text: 'A rebranded, extended fork of <em>EssentialsX</em> for Paper and Spigot. GPL-3.0-or-later, and not affiliated with the EssentialsX project.', stat: '160+', statIcon: 'cmd', statLabel: 'commands kept and extended', note: 'Essence keeps the familiar EssentialsX feature set under an independent identity, with its own NOTICE and credits.', art: 'bars', seed: 31, cap: 'Derivative of EssentialsX', rail: 'The fork' },
	{ title: 'The rebrand', text: 'One plugin, modules, packages, commands, permissions under essence.*, configuration and messages. 2,393 commits.', stat: '2,393', statIcon: 'commit', statLabel: 'commits', note: 'Plugin name, modules, packages, commands, permissions, configuration and messages are all Essence.', art: 'grid', seed: 32, cap: 'essence.*', rail: 'The rebrand' },
	{ title: 'Native target selectors', text: '@a, @p, @r and @s implemented in Essence itself, with selector filters on Minecraft 1.13 or newer. Refused on older servers rather than silently ignored.', stat: '4', statIcon: 'user', statLabel: 'selectors: @a, @p, @r, @s', note: 'Filters like [distance=..8,tag=...] require 1.13+ and are refused on older servers.', art: 'lines', seed: 33, cap: '@a @p @r @s', rail: 'Selectors' },
	{ title: 'The GUI', text: '/essence menu opens configurable inventories covering every command the plugin registers, permission-aware, with sign prompts that time out after 30 seconds and a second click to confirm destructive actions.', stat: '30s', statIcon: 'clock', statLabel: 'sign prompt timeout', note: 'An unanswered prompt times out after 30 seconds and the temporary sign is removed.', art: 'word', seed: 34, artWord: ['/essence menu', '  Economy', '  Moderation', '  Teleport', '  Admin'], cap: 'Built-in GUI', rail: 'The GUI' },
	{ title: 'The addons', text: 'A Discord addon with account linking, an XMPP addon, holograms with PlaceholderAPI, and persistent warnings in warn.yml. AntiBuild, Chat, GeoIP and Protect live in the core plugin.', stat: '4', statIcon: 'layers', statLabel: 'core modules added: AntiBuild, Chat, GeoIP, Protect', note: 'All upstream modules are present, plus the Discord and XMPP addons.', art: 'rings', seed: 35, cap: 'Core + addons', rail: 'Addons' }
];

const VIVRE_STORY: Chapter[] = [
	{ title: 'The problem', text: 'Watching a series in the wrong order is easy. Vivre works out where to start, what order, and which entries are filler.', stat: '1,608', statIcon: 'commit', statLabel: 'commits', note: 'Vivre tells you the order to watch or read something in, with the reason for each step.', art: 'lines', seed: 41, cap: 'Where to start', rail: 'Problem' },
	{ title: 'The engine', text: 'The main line in release order starting with the earliest dated entry. Side stories anchored to the nearest main-line entry, retellings marked to read instead, recaps safe to skip, undated entries last with a note.', stat: '5', statIcon: 'layers', statLabel: 'step rules, in pipeline order', note: "Every rule the code applies is stated in order in the engine folder's own RULES.md.", art: 'marks', seed: 42, cap: 'Watch order', rail: 'Watch engine' },
	{ title: 'Reading order', text: 'The same relation graph drives reading order for <em>manga, manhwa, manhua and light novels</em>: same list, filter, warnings, place marker and copy control.', stat: '4', statIcon: 'book', statLabel: 'print formats', note: 'A print series is read, not watched, so it does not go through the watch engine.', art: 'grid', seed: 43, cap: 'Print series', rail: 'Reading order' },
	{ title: 'The data', text: 'Built on real AniList data: every entry, why it sits where it does, and where you left off. Postgres through drizzle, 61 SQL migrations.', stat: '61', statIcon: 'box', statLabel: 'SQL migrations', note: 'Data lives in Postgres through drizzle-orm, with 61 SQL migrations under drizzle/.', art: 'bars', seed: 44, cap: 'AniList · Postgres', rail: 'The data' },
	{ title: 'The dashboard', text: 'Signed in with a passkey: a timeline, lists, votes and reminders. Next 16.5.3, React 19.3.1, Tailwind 4.3.5, better-auth with passkeys, Vitest 5.1.2.', stat: '19.3.1', statIcon: 'star', statLabel: 'React version, on Next 16.5.3', note: 'Pinned stack: Next 16.5.3 App Router, React 19.3.1, Tailwind 4.3.5, Vitest 5.1.2, bun 1.5.0.', art: 'rings', seed: 45, cap: 'Signed-in dashboard', rail: 'Dashboard' }
];

const BARG_STORY: Chapter[] = [
	{ title: 'The screener', text: "A Go daemon, <em>bargd</em>, owns the domain and is the only writer to the database; bargctl talks to it. The screener fills from the daemon's first cycle after boot.", stat: '825', statIcon: 'commit', statLabel: 'commits', note: 'bargd runs the migrations, ingests the seeded venues, evaluates the strategy pack and scores what it fetched.', art: 'bars', seed: 51, cap: 'bargd · bargctl', rail: 'Screener' },
	{ title: 'The simulated desk', text: 'Paper trading, a demo engine and paper perpetuals. <em>Everything traded in barg is simulated</em>, and nothing here is financial advice.', stat: '0', statIcon: 'shield', statLabel: 'real orders placed', note: 'Every trade in barg is simulated. Nothing in it is financial advice.', art: 'grid', seed: 52, cap: 'Paper only', rail: 'Simulated desk' },
	{ title: 'The strategies', text: 'A strategy pack scored on the first cycle. Backtests and walk-forward validation with deflated Sharpe and Bonferroni and Benjamini-Hochberg p-values, behind a meta-labelling gate.', stat: '2', statIcon: 'slide', statLabel: 'multiple-testing corrections', note: 'Deflated Sharpe, Bonferroni and Benjamini-Hochberg p-values, with a meta-labelling gate.', art: 'marks', seed: 53, cap: 'Strategy lab', rail: 'Strategies' },
	{ title: 'The rule lab', text: 'Strategies built from named rules with grid sweeps, and <em>no arbitrary code</em>.', stat: '0', statIcon: 'code', statLabel: 'lines of user code executed', note: 'Rules are named building blocks; sweeps search their combinations.', art: 'word', seed: 54, artWord: ['rule: rsi(14) < 30', 'sweep: threshold 20..35', 'grid: 144 combos', 'no arbitrary code'], cap: 'Named rules only', rail: 'Rule lab' },
	{ title: 'The stack and community', text: 'Hono on Bun at the edge, SvelteKit for the UI, Postgres 16 under it, docker compose for the whole stack. Shared journals, leaderboards and an installable offline PWA.', stat: '16', statIcon: 'box', statLabel: 'Postgres major version', note: 'Postgres 16, a Hono edge on Bun, SvelteKit, docker compose, and an installable offline PWA.', art: 'rings', seed: 55, cap: 'Hono · SvelteKit · Postgres 16', rail: 'Stack & community' }
];

const JOURNEY_STORY: Chapter[] = [
	{ title: 'A GitHub account opens', text: 'The ArtificialXDev GitHub account is created on 1 February 2022.', stat: '2022', statIcon: 'globe', statLabel: '1 February 2022', note: 'GitHub account ArtificialXDev is created on 1 February 2022.', art: 'marks', seed: 61, cap: 'First step', tag: '1 Feb 2022', rail: '1 Feb 2022' },
	{ title: 'Unanimous Inc is founded', text: 'The Unanimous-Inc organization is created on 11 October 2026.', stat: '11 Oct', statIcon: 'layers', statLabel: '2026: Unanimous Inc is founded', note: 'Unanimous-Inc is created on 11 October 2026.', art: 'rings', seed: 62, cap: 'Unanimous Inc', tag: '11 Oct 2026', rail: '11 Oct 2026' },
	{ title: 'The first four', text: 'November 2026: <em>loki</em>, <em>essence</em>, <em>infors</em> and <em>dext</em> come first.', stat: '4', statIcon: 'box', statLabel: 'repositories first out', note: 'loki, essence, infors and dext.', art: 'grid', seed: 63, cap: 'Nov 2026', tag: 'Nov 2026', rail: 'Nov 2026' },
	{ title: 'Tandem and the first products', text: 'December 2026: <em>tandem</em> on 6 Dec, <em>discord-tdm</em> on 11 Dec, <em>Barg</em> on 16 Dec, <em>vivre</em> on 19 Dec.', stat: '4', statIcon: 'star', statLabel: 'releases in 14 days', note: 'tandem (6 Dec), discord-tdm (11 Dec), Barg (16 Dec), vivre (19 Dec).', art: 'bars', seed: 64, cap: 'Dec 2026', tag: 'Dec 2026', rail: 'Dec 2026' },
	{ title: 'The Tandem tool stack', text: '23 December 2026: packages, bell, spoke, crush, hel, redis-tandem, tandem-treesitter, tandem.nvim, zed-tandem and homebrew-tandem.', stat: '10', statIcon: 'layers', statLabel: 'Tandem tool repositories', note: 'packages, bell, spoke, crush, hel, redis-tandem, tandem-treesitter, tandem.nvim, zed-tandem, homebrew-tandem.', art: 'lines', seed: 65, cap: '23 Dec 2026', tag: '23 Dec 2026', rail: '23 Dec 2026' },
	{ title: 'Where it stands', text: '78 days after the org was founded: 18 repositories, 12,534 commits, 16 packages, and Tandem at v4.13.0.', stat: '12,534', statIcon: 'commit', statLabel: 'commits across 18 repositories', note: '18 repositories: 11 public and 7 private. 16 packages in the loki catalog. Tandem v4.13.0.', art: 'word', seed: 66, artWord: ['18 repositories', '11 public · 7 private', '12,534 commits', '16 packages', 'Tandem 4.13.0'], cap: '28 Dec 2026', tag: '28 Dec 2026', rail: '28 Dec 2026' }
];

export const STORY: Record<string, Chapter[]> = {
	tandem: TANDEM_STORY,
	dext: DEXT_STORY,
	essence: ESSENCE_STORY,
	vivre: VIVRE_STORY,
	barg: BARG_STORY,
	journey: JOURNEY_STORY
};

export type Cmd = { cmd: string; desc: string; tag: string; btns?: string };
export const DEXT_CMDS: Cmd[] = [
	{ cmd: '/analytics', desc: 'Summarise server activity for the last 1 to 30 days', tag: 'use', btns: '1d,7d,30d' },
	{ cmd: '/autoresponder', desc: 'Trigger and reply rules managed by staff', tag: 'use', btns: 'Add,List,Remove' },
	{ cmd: '/bank', desc: 'Move coins into savings that earn 1% daily interest', tag: 'use', btns: 'Deposit,Withdraw,Balance' },
	{ cmd: '/casino', desc: 'Wallet, daily, work, beg, rob, donate and a leaderboard', tag: 'use', btns: 'Balance,Daily,Shop' },
	{ cmd: '/counting', desc: 'Make one channel a counting channel with a best run', tag: 'use', btns: 'Set,Status,Reset' },
	{ cmd: '/craft', desc: 'Turn materials into Toolkit, Focus lens and Gadget items', tag: 'use', btns: 'Recipe,List,Sell' },
	{ cmd: '/customcommand', desc: 'Server-defined replies with variables like {user}', tag: 'use', btns: 'Add,Edit,List' },
	{ cmd: '/farm', desc: 'Plant, water and harvest crops for coins', tag: 'use', btns: 'Plant,Water,Harvest' },
	{ cmd: '/fun', desc: '8ball, roll, choose, coinflip, bonk and more', tag: 'use', btns: '8ball,Roll,Rate' },
	{ cmd: '/game', desc: '21 games, from chess and poker to wordle and UNO', tag: 'use', btns: 'RPS,Chess,UNO' },
	{ cmd: '/giveaway', desc: 'Giveaways with role, level and account-age requirements', tag: 'use', btns: 'Start,End,Reroll' },
	{ cmd: '/help', desc: 'Help built from the command registry', tag: 'use', btns: 'Slash,Topic' },
	{ cmd: '/image', desc: '18 image generators and filters', tag: 'use', btns: 'Gens,Filters' },
	{ cmd: '/information', desc: 'Settings, modules, permissions and the setup checklist', tag: 'use', btns: 'Settings,Modules,Help' },
	{ cmd: '/invites', desc: 'Who invited whom, with an inviter leaderboard', tag: 'use', btns: 'View,Leaderboard' },
	{ cmd: '/lookup', desc: 'Weather, Wikipedia, dictionary, translate and TTS', tag: 'use', btns: 'Weather,Wiki,TTS' },
	{ cmd: '/lootbox', desc: 'Loot boxes bought with coins', tag: 'use', btns: 'Open,Info' },
	{ cmd: '/market', desc: 'Trade crafting materials and crafted items for coins', tag: 'use', btns: 'Browse,List,View' },
	{ cmd: '/mod', desc: 'Bans, mutes, timeouts, warnings, prune, lockdown and cases', tag: 'use', btns: 'Warn,Mute,Cases' },
	{ cmd: '/modmail', desc: 'A private mail thread with staff, and appeals', tag: 'use', btns: 'Open,Close,List' },
	{ cmd: '/music', desc: 'Play and queue tracks with playlists, lyrics and filters', tag: 'use', btns: 'Play,Skip,Queue' },
	{ cmd: '/personal', desc: 'AFK, todos, reminders, scheduled messages, time zones', tag: 'use', btns: 'AFK,Todo,Tz' },
	{ cmd: '/pet', desc: 'Adopt, feed, rename and release pets', tag: 'use', btns: 'Adopt,Feed,List' },
	{ cmd: '/poll', desc: 'Polls with button and select voting', tag: 'use', btns: 'Create,End' },
	{ cmd: '/quest', desc: 'Daily and weekly objectives with live progress', tag: 'use', btns: 'View,Claim' },
	{ cmd: '/quote', desc: 'Save and recall a message as a quote', tag: 'use', btns: 'Save,Random' },
	{ cmd: '/rank', desc: 'Canvas rank card, levels, badges and leaderboards', tag: 'use', btns: 'Card,Achievements,Badges' },
	{ cmd: '/reactions', desc: '19 reaction GIFs on demand', tag: 'use', btns: 'List,Random' },
	{ cmd: '/roles', desc: 'Self-service roles, role panels and a roles shop', tag: 'use', btns: 'Panel,Shop,List' },
	{ cmd: '/rss', desc: 'Follow RSS and Atom feeds in a channel', tag: 'use', btns: 'Add,List,Remove' },
	{ cmd: '/server', desc: 'Server info', tag: 'use', btns: 'Info,Emoji' },
	{ cmd: '/starboard', desc: "Starboard for the server's best messages", tag: 'use', btns: 'Set,Status' },
	{ cmd: '/sticky', desc: 'Posts that stay at the bottom of a channel', tag: 'use', btns: 'Set,Clear' },
	{ cmd: '/suggestions', desc: 'Suggestion channels with voting', tag: 'use', btns: 'Set,List' },
	{ cmd: '/tags', desc: 'Server tags managed by staff', tag: 'use', btns: 'Add,List,Remove' },
	{ cmd: '/tickets', desc: 'Support panels, transfers, HTML transcripts and ratings', tag: 'use', btns: 'Open,Close,Stats' },
	{ cmd: '/tool', desc: 'Calculator, units, currency, colour and snowflakes', tag: 'use', btns: 'Calc,Units,Colour' },
	{ cmd: '/user', desc: 'User info and profiles', tag: 'use', btns: 'Info,Avatar' },
	{ cmd: '/vc', desc: 'Temporary voice channels with allowlists', tag: 'use', btns: 'New,Limit,Lock' },
	{ cmd: '/welcome', desc: 'Join greetings in one channel', tag: 'use', btns: 'Set,Test' }
];

export const ESS_CMDS: Cmd[] = [
	{ cmd: '/essence menu', desc: 'Built-in GUI covering every command, permission-aware', tag: 'essence' },
	{ cmd: '/essence reload', desc: 'Reload the plugin and its configuration files', tag: 'essence' },
	{ cmd: '/warn', desc: 'Warn a player, or list and clear persistent warnings in warn.yml', tag: 'essence' },
	{ cmd: '/sudo', desc: 'Make a target run a command or send a chat message; -s skips confirmation', tag: 'essence' },
	{ cmd: '/hologram', desc: 'Place floating text with colour codes, placeholders and PlaceholderAPI', tag: 'essence' },
	{ cmd: '/npc', desc: 'Place a right-clickable NPC with a click command and permission', tag: 'essence' },
	{ cmd: '/ah', desc: 'Auction house: list in your hand, browse and buy', tag: 'essence' },
	{ cmd: '/chestshop', desc: 'Create a chest shop on the chest you are looking at', tag: 'essence' },
	{ cmd: '/market', desc: 'Browse the player market listings', tag: 'essence' },
	{ cmd: '/warps', desc: 'Paged warp menu', tag: 'essence' },
	{ cmd: '/warp', desc: 'Teleport to a named warp', tag: 'essence' },
	{ cmd: '/setwarp', desc: 'Create a warp where you stand', tag: 'essence' },
	{ cmd: '/spawn', desc: 'Teleport to the warp named spawn', tag: 'essence' },
	{ cmd: '/setspawn', desc: 'Set the spawn point', tag: 'essence' },
	{ cmd: '/punishments', desc: 'Punishment history: bans, kicks, mutes, warnings, jails', tag: 'essence' },
	{ cmd: '/stats', desc: 'Kills, deaths, playtime and blocks mined', tag: 'essence' },
	{ cmd: '/daily', desc: 'Login reward once per cooldown', tag: 'essence' },
	{ cmd: '/vote', desc: 'Voting links and rewards', tag: 'essence' },
	{ cmd: '/votes', desc: 'Vote totals', tag: 'essence' },
	{ cmd: '/claim', desc: 'Land claims with a claim wand', tag: 'essence' },
	{ cmd: '/itemfactory', desc: 'Named item templates, alias /items', tag: 'essence' },
	{ cmd: '/mail', desc: 'Send mail, with item attachments', tag: 'essence' },
	{ cmd: '/crates', desc: 'Crate keys and weighted loot boxes', tag: 'essence' },
	{ cmd: '/report', desc: 'File a player report for staff', tag: 'essence' },
	{ cmd: '/ticket', desc: 'Open a staff help ticket', tag: 'essence' },
	{ cmd: '/quests', desc: 'Quest and achievement progress screen', tag: 'essence' },
	{ cmd: '/worldspawn', desc: 'Per-world spawn points', tag: 'essence' },
	{ cmd: '/home', desc: 'Teleport to one of your homes', tag: 'upstream' },
	{ cmd: '/sethome', desc: 'Set a home', tag: 'upstream' },
	{ cmd: '/delhome', desc: 'Delete a home', tag: 'upstream' },
	{ cmd: '/tpa', desc: 'Request to teleport to a player', tag: 'upstream' },
	{ cmd: '/tpaccept', desc: 'Accept a teleport request', tag: 'upstream' },
	{ cmd: '/kit', desc: 'Claim a kit', tag: 'upstream' },
	{ cmd: '/heal', desc: 'Restore health', tag: 'upstream' },
	{ cmd: '/feed', desc: 'Restore hunger', tag: 'upstream' },
	{ cmd: '/fly', desc: 'Toggle flight', tag: 'upstream' },
	{ cmd: '/god', desc: 'Toggle invulnerability', tag: 'upstream' },
	{ cmd: '/gamemode', desc: 'Change game mode', tag: 'upstream' },
	{ cmd: '/money', desc: 'Check a balance', tag: 'upstream' },
	{ cmd: '/pay', desc: 'Pay another player', tag: 'upstream' },
	{ cmd: '/eco', desc: 'Manage player balances', tag: 'upstream' },
	{ cmd: '/ban', desc: 'Ban a player', tag: 'upstream' },
	{ cmd: '/kick', desc: 'Kick a player', tag: 'upstream' },
	{ cmd: '/mute', desc: 'Mute a player', tag: 'upstream' },
	{ cmd: '/msg', desc: 'Private message a player', tag: 'upstream' },
	{ cmd: '/broadcast', desc: 'Broadcast a message to the server', tag: 'upstream' },
	{ cmd: '/back', desc: 'Return to your last position', tag: 'upstream' }
];

export const SWITCHES: { name: string; fact: string }[] = [
	{ name: 'AntiBuild', fact: 'Stops players without build permission from placing or breaking blocks.' },
	{ name: 'Chat', fact: 'Every chat line is formatted by the channel its sender is in.' },
	{ name: 'GeoIP', fact: 'Resolves where connecting players come from at login.' },
	{ name: 'Protect', fact: 'Blocks changes to the world by players who lack build permission.' },
	{ name: 'Discord', fact: 'An addon that links Discord accounts to players.' },
	{ name: 'XMPP', fact: 'An addon that bridges chat to an XMPP account.' },
	{ name: 'Spawn', fact: 'Spawn commands and respawn handling, a module toggle in the core plugin.' },
	{ name: 'Holograms', fact: 'Floating text with permission gates, stored in holograms.yml.' }
];

export const PIPELINE: { title: string; icon: string; desc: string }[] = [
	{ title: 'Source', icon: 'book', desc: 'order.tandem is read as UTF-8 text.' },
	{ title: 'Lexer', icon: 'search', desc: 'The text becomes tokens: keywords, names, numbers, strings, punctuation.' },
	{ title: 'Parser', icon: 'layers', desc: 'Tokens become a syntax tree: classes, methods, blocks, expressions.' },
	{ title: 'AST', icon: 'grid', desc: 'Typed nodes with resolved names: Order, f64, string.' },
	{ title: 'Codegen', icon: 'cpu', desc: 'The tree becomes native instructions for the target machine.' },
	{ title: 'Native binary', icon: 'terminal', desc: 'One binary, the runtime linked in, no VM.' }
];

export const LANGS = ['C', 'Go', 'TypeScript', 'Rust', 'Java', 'Python', 'Lua', 'Tandem'];
