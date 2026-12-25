import { ACTIVITY_DAYS, getRecentSessions, getVaccRoster, type MenaRoster, type MenaSession } from '$lib/server/mena';

/** Session length in minutes. Falls back to the logon and logoff times when the length was not recorded. */
export function sessionMinutes(session: MenaSession) {
	if (session.durationMinutes > 0) return session.durationMinutes;
	return Math.max(0, (new Date(session.logoffTime).getTime() - new Date(session.logonTime).getTime()) / 60_000);
}

export async function loadActivity(fetch: typeof globalThis.fetch): Promise<{ roster: MenaRoster; sessions: MenaSession[]; days: number }> {
	const roster = await getVaccRoster(fetch);
	const { sessions } = await getRecentSessions(fetch, roster.vacc);

	return { roster, sessions, days: ACTIVITY_DAYS };
}
