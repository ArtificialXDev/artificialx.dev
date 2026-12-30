import { VERSIONS } from '$lib/data';

export type LiveStats = {
	repos: number;
	commits: number;
	publicRepos: number;
	privateRepos: number;
	perRepo: Record<string, number>;
	versions: Record<string, string>;
	updatedAt: string;
	source: string;
};

export const live = $state({
	ok: false,
	updatedAt: '',
	source: '',
	repos: 0,
	commits: 0,
	publicRepos: 0,
	privateRepos: 0,
	perRepo: {} as Record<string, number>,
	versions: {} as Record<string, string>
});

let started = false;

export function loadLive() {
	if (started) return;
	started = true;
	fetch('/api/stats')
		.then((r) => (r.ok ? r.json() : null))
		.then((d: LiveStats | null) => {
			if (!d || d.source !== 'graphql') return;
			live.perRepo = d.perRepo || {};
			live.versions = d.versions || {};
			live.repos = d.repos;
			live.commits = d.commits;
			live.publicRepos = d.publicRepos;
			live.privateRepos = d.privateRepos;
			live.updatedAt = d.updatedAt;
			live.source = d.source;
			live.ok = true;
		})
		.catch(() => {});
}

export const fmtNum = (n: number) => Math.round(n).toLocaleString('en-US');

export function nRepos(fallback: number) {
	return live.ok ? live.repos : fallback;
}
export function nCommits(fallback: number) {
	return live.ok ? live.commits : fallback;
}
export function nPublic(fallback: number) {
	return live.ok ? live.publicRepos : fallback;
}
export function repoCommits(name: string, fallback: number) {
	const v = live.perRepo[name];
	return live.ok && typeof v === 'number' ? v : fallback;
}
export function repoVersion(name: string) {
	return live.versions[name] || VERSIONS[name] || '';
}
export function liveTime() {
	if (!live.updatedAt) return '';
	try {
		return new Intl.DateTimeFormat('en-GB', {
			timeZone: 'Asia/Karachi',
			hour: '2-digit',
			minute: '2-digit',
			hour12: false
		}).format(new Date(live.updatedAt));
	} catch {
		return '';
	}
}
