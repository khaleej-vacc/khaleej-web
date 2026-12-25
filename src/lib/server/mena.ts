import { env } from '$env/dynamic/private';

const BASE_URL = 'https://api.vatsim.me/v1';

// MENA HQ allows 60 requests/min per key, so responses are kept in memory for a few minutes.
const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { time: number; data: unknown }>();

export interface MenaRosterController {
	cid: string;
	name: string;
	rating: string | null;
	positions: string[];
}

export interface MenaRoster {
	vacc: string;
	vaccName: string;
	generatedAt: string;
	counts: { home: number; visiting: number };
	home: MenaRosterController[];
	visiting: MenaRosterController[];
}

/** GET a path on the VATMENA HQ public API, with a short in-memory cache (stale data is served if HQ is down). */
export async function menaGet<T>(fetch: typeof globalThis.fetch, path: string): Promise<T> {
	const cached = cache.get(path);
	if (cached && Date.now() - cached.time < CACHE_TTL_MS) return cached.data as T;

	try {
		if (!env.MENA_API_KEY) throw new Error('MENA_API_KEY is not set');

		const response = await fetch(BASE_URL + path, {
			headers: { Accept: 'application/json', Authorization: `Bearer ${env.MENA_API_KEY}` },
			signal: AbortSignal.timeout(8000)
		});

		if (!response.ok) {
			const body = await response.json().catch(() => null);
			throw new Error(`MENA API ${path} returned ${response.status} ${body?.error ?? response.statusText}${body?.message ? `: ${body.message}` : ''}`);
		}

		const data = (await response.json()) as T;
		cache.set(path, { time: Date.now(), data });
		return data;
	} catch (err) {
		if (cached) {
			console.error('[mena] Request failed, serving stale cached data instead:', err);
			return cached.data as T;
		}
		throw err;
	}
}

export function getVaccRoster(fetch: typeof globalThis.fetch) {
	if (!env.MENA_VACC_CODE) throw new Error('MENA_VACC_CODE is not set');
	return menaGet<MenaRoster>(fetch, `/vaccs/${encodeURIComponent(env.MENA_VACC_CODE)}/roster`);
}

/* ---------- Events ---------- */

export interface MenaEvent {
	id: string;
	title: string;
	date: string;
	startTime: string;
	endTime: string;
	startIso: string | null;
	endIso: string | null;
	airports: string[];
	source: 'hq' | 'vatsim';
	externalId: string | null;
	// The shape of these objects varies between events, so they are read defensively
	atcPositions: Record<string, unknown>[];
}

export function listUpcomingEvents(fetch: typeof globalThis.fetch) {
	return menaGet<{ count: number; events: MenaEvent[] }>(fetch, '/events?upcoming=true&limit=200');
}

export function getEvent(fetch: typeof globalThis.fetch, id: string) {
	return menaGet<MenaEvent>(fetch, `/events/${encodeURIComponent(id)}`);
}

/* ---------- Staff ---------- */

export interface MenaStaffMember {
	position: string;
	callsign: string;
	name: string;
	cid: string;
	vacant: boolean;
}

export function getVaccStaff(fetch: typeof globalThis.fetch) {
	if (!env.MENA_VACC_CODE) throw new Error('MENA_VACC_CODE is not set');
	return menaGet<{ vacc: string; count: number; staff: MenaStaffMember[] }>(fetch, `/vaccs/${encodeURIComponent(env.MENA_VACC_CODE)}/staff`);
}

/* ---------- ATC sessions ---------- */

export const ACTIVITY_DAYS = 30; // the API allows windows of up to 31 days

export interface MenaSession {
	cid: string;
	name: string;
	callsign: string;
	facility: string | null;
	vacc: string;
	logonTime: string;
	logoffTime: string;
	durationMinutes: number;
}

/** Completed sessions for the last 30 days. The window is rounded to 5 minutes so that the cache can be reused. */
export function getRecentSessions(fetch: typeof globalThis.fetch, vacc: string) {
	const to = new Date(Math.floor(Date.now() / 300_000) * 300_000);
	const from = new Date(to.getTime() - ACTIVITY_DAYS * 86_400_000);

	const query = new URLSearchParams({ from: from.toISOString(), to: to.toISOString(), vacc });
	return menaGet<{ count: number; sessions: MenaSession[] }>(fetch, `/atc/sessions?${query}`);
}
