import type { PageServerLoad } from './$types';

import { loadActivity, sessionMinutes } from '$lib/server/activity';

interface ActivitySession {
	callsign: string;
	logon: string;
	minutes: number;
}

export const load: PageServerLoad = async ({ fetch, url, locals }) => {
	// Everything here is about the logged-in member only
	if (!locals.user) return { activity: null as null | { days: number; totalMinutes: number; sessions: ActivitySession[] }, unavailable: false };

	try {
		const { sessions, days } = await loadActivity(fetch);

		const own: ActivitySession[] = sessions
			.filter((session) => session.cid === String(locals.user!.cid))
			.map((session) => ({ callsign: session.callsign, logon: session.logonTime, minutes: sessionMinutes(session) }))
			.sort((a, b) => b.logon.localeCompare(a.logon));

		return { activity: { days, totalMinutes: own.reduce((total, session) => total + session.minutes, 0), sessions: own }, unavailable: false };
	} catch (err) {
		console.error(`[${url.pathname}] Error Fetching Activity:`);
		console.error(err);

		return { activity: null, unavailable: true };
	}
};
