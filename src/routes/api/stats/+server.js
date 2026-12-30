import { json } from '@sveltejs/kit';

export const prerender = false;

const ORG = 'Unanimous-Inc';
const EXCLUDED = new Set(['ayzinsha', 'ayzinsha-theme']);
const TTL_MS = 30 * 60 * 1000;
const VERSION_RE = /^v?\d+(?:\.\d+)+(?:-[0-9A-Za-z.-]+)?$/;
const CACHE_HEADERS = { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400' };

let cache = null;
let pending = null;

function empty() {
	return {
		repos: 0,
		commits: 0,
		publicRepos: 0,
		privateRepos: 0,
		perRepo: {},
		versions: {},
		updatedAt: '',
		source: ''
	};
}

function isVersion(tag) {
	if (!tag || tag.length > 32) return false;
	if (tag.toLowerCase() === 'latest') return false;
	if (/semver/i.test(tag)) return false;
	return VERSION_RE.test(tag);
}

function pickVersion(node) {
	const rel = node?.latestRelease?.tagName;
	if (isVersion(rel)) return rel;
	for (const t of node?.refs?.nodes ?? []) {
		if (isVersion(t?.name)) return t.name;
	}
	return undefined;
}

async function fetchGraphQL(token) {
	const query = `query($login: String!) {
		organization(login: $login) {
			repositories(first: 100, orderBy: { field: NAME, direction: ASC }) {
				totalCount
				nodes {
					name
					isPrivate
					stargazers { totalCount }
					pushedAt
					defaultBranchRef { target { ... on Commit { history { totalCount } } } }
					latestRelease { tagName }
					refs(refPrefix: "refs/tags/", first: 10, orderBy: { field: TAG_COMMIT_DATE, direction: DESC }) { nodes { name } }
				}
			}
		}
	}`;
	const res = await fetch('https://api.github.com/graphql', {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${token}`,
			'Content-Type': 'application/json',
			'User-Agent': 'shahzain-portfolio-stats'
		},
		body: JSON.stringify({ query, variables: { login: ORG } })
	});
	if (!res.ok) throw new Error(`github graphql ${res.status}`);
	const body = await res.json();
	if (!body.data?.organization) throw new Error('github graphql: no organization in response');
	const nodes = body.data.organization.repositories.nodes ?? [];
	const out = empty();
	for (const node of nodes) {
		if (EXCLUDED.has(node.name)) continue;
		const commits = node.defaultBranchRef?.target?.history?.totalCount ?? 0;
		out.repos += 1;
		out.commits += commits;
		if (node.isPrivate) out.privateRepos += 1;
		else out.publicRepos += 1;
		out.perRepo[node.name] = commits;
		const v = pickVersion(node);
		if (v) out.versions[node.name] = v;
	}
	out.updatedAt = new Date().toISOString();
	out.source = 'graphql';
	return out;
}

async function fetchRestPublic() {
	const base = 'https://api.github.com';
	const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'shahzain-portfolio-stats' };
	const res = await fetch(`${base}/orgs/${ORG}/repos?per_page=100&type=public`, { headers });
	if (!res.ok) throw new Error(`github rest ${res.status}`);
	const list = (await res.json()).filter((r) => !EXCLUDED.has(r.name) && !r.private);
	const out = empty();
	out.source = 'rest-public';
	let idx = 0;
	const work = async () => {
		while (idx < list.length) {
			const r = list[idx++];
			let commits = 0;
			const cRes = await fetch(`${base}/repos/${ORG}/${r.name}/commits?per_page=1`, { headers });
			if (cRes.ok) {
				const link = cRes.headers.get('link') || '';
				const m = /[?&]page=(\d+)>; rel="last"/.exec(link);
				if (m) commits = Number(m[1]);
				else {
					const arr = await cRes.json().catch(() => []);
					commits = Array.isArray(arr) ? arr.length : 0;
				}
			}
			let v;
			const relRes = await fetch(`${base}/repos/${ORG}/${r.name}/releases/latest`, { headers });
			if (relRes.ok) {
				const rel = await relRes.json().catch(() => null);
				if (isVersion(rel?.tag_name)) v = rel.tag_name;
			}
			if (!v) {
				const tRes = await fetch(`${base}/repos/${ORG}/${r.name}/tags?per_page=10`, { headers });
				if (tRes.ok) {
					const tags = await tRes.json().catch(() => []);
					for (const t of tags) {
						if (isVersion(t?.name)) {
							v = t.name;
							break;
						}
					}
				}
			}
			out.repos += 1;
			out.publicRepos += 1;
			out.commits += commits;
			out.perRepo[r.name] = commits;
			if (v) out.versions[r.name] = v;
		}
	};
	await Promise.all(Array.from({ length: Math.min(4, list.length) }, work));
	out.updatedAt = new Date().toISOString();
	return out;
}

export async function GET() {
	const now = Date.now();
	if (cache && now - cache.at < TTL_MS) {
		return json(cache.data, { headers: { ...CACHE_HEADERS, 'X-Stats-Cache': 'hit' } });
	}
	try {
		if (!pending) {
			const token = process.env.GITHUB_TOKEN;
			const job = token ? fetchGraphQL(token) : fetchRestPublic();
			pending = job
				.then((data) => {
					cache = { at: Date.now(), data };
					return data;
				})
				.finally(() => {
					pending = null;
				});
		}
		const data = await pending;
		return json(data, { headers: { ...CACHE_HEADERS, 'X-Stats-Cache': 'miss' } });
	} catch (err) {
		if (cache) {
			return json(cache.data, { headers: { ...CACHE_HEADERS, 'X-Stats-Cache': 'stale' } });
		}
		return json(
			{ error: 'stats_unavailable', message: err instanceof Error ? err.message : 'unknown' },
			{ status: 503, headers: { 'Cache-Control': 'no-store' } }
		);
	}
}
