import type { PageServerLoad } from './$types';

import { getVaccStaff } from '$lib/server/mena';
import { loadActivity, sessionMinutes } from '$lib/server/activity';

interface VaccMembership {
	name: string;
	status: 'home' | 'visiting' | 'none';
	positions: string[];
	staffPost: string | null;
}

interface ActivitySession {
	callsign: string;
	logon: string;
	minutes: number;
}

interface Activity {
	days: number;
	totalMinutes: number;
	sessions: ActivitySession[];
}

export const load: PageServerLoad = async ({ fetch, url, locals }) => {
	// Everything here is about the logged-in member only
	const empty = { vacc: null as VaccMembership | null, activity: null as Activity | null, unavailable: false };
	if (!locals.user) return empty;

	const cid = String(locals.user.cid);
	const result = { ...empty };

	try {
		const { roster, sessions, days } = await loadActivity(fetch);

		const home = roster.home.find((controller) => controller.cid === cid);
		const visiting = roster.visiting.find((controller) => controller.cid === cid);

		result.vacc = { name: roster.vaccName, status: home ? 'home' : visiting ? 'visiting' : 'none', positions: (home ?? visiting)?.positions ?? [], staffPost: null };

		const own: ActivitySession[] = sessions
			.filter((session) => session.cid === cid)
			.map((session) => ({ callsign: session.callsign, logon: session.logonTime, minutes: sessionMinutes(session) }))
			.sort((a, b) => b.logon.localeCompare(a.logon));

		result.activity = { days, totalMinutes: own.reduce((total, session) => total + session.minutes, 0), sessions: own };
	} catch (err) {
		console.error(`[${url.pathname}] Error Fetching Profile:`);
		console.error(err);
		result.unavailable = true;
	}

	if (result.vacc) {
		try {
			const { staff } = await getVaccStaff(fetch);
			result.vacc.staffPost = staff.find((member) => !member.vacant && member.cid === cid)?.position ?? null;
		} catch (err) {
			console.error(`[${url.pathname}] Error Fetching Staff Post:`);
			console.error(err);
		}
	}

	return result;
};
