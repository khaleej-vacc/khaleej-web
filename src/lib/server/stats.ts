import { getRecentSessions, getVaccRoster, menaGet } from '$lib/server/mena';
import { sessionMinutes } from '$lib/server/activity';

export interface MonthHours {
	month: string;
	total: number;
	facilities: { name: string; hours: number }[];
}

interface MonthlyStats {
	months: { month: string; year: number; vaccs: { code: string; totalHours: number; facilities: { name: string; hours: number }[] }[] }[];
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** The API only says that `month` is a label, so "2026-12", "12", "December" and "Dec" are all understood. Returns -1 if unknown. */
export function monthIndex(label: string) {
	const text = String(label).trim().toLowerCase();

	const iso = text.match(/^\d{4}-(\d{2})/);
	if (iso) return Number(iso[1]) - 1;
	if (/^\d{1,2}$/.test(text)) return Number(text) - 1;

	return MONTHS.findIndex((name) => text.startsWith(name));
}

const byHours = (a: { hours: number }, b: { hours: number }) => b.hours - a.hours;

/** Hours the vACC has controlled so far this month (UTC). Uses HQ's monthly statistics, or adds up the sessions if they are not there yet. */
export async function getMonthHours(fetch: typeof globalThis.fetch): Promise<MonthHours> {
	const now = new Date();
	const month = now.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' });
	const roster = await getVaccRoster(fetch);

	try {
		const { months } = await menaGet<MonthlyStats>(fetch, `/stats/monthly?year=${now.getUTCFullYear()}&limit=12`);

		const entry = months.find((item) => monthIndex(item.month) === now.getUTCMonth() && (item.year ?? now.getUTCFullYear()) === now.getUTCFullYear());
		const vacc = entry?.vaccs.find((item) => item.code.toLowerCase() === roster.vacc.toLowerCase());

		if (vacc) return { month, total: vacc.totalHours, facilities: vacc.facilities.filter((facility) => facility.hours > 0).sort(byHours) };
	} catch (err) {
		console.error('[stats] Error Fetching Monthly Stats, using sessions instead:');
		console.error(err);
	}

	// Fallback: completed sessions since the 1st of the month
	const { sessions } = await getRecentSessions(fetch, roster.vacc);
	const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);

	const perFacility = new Map<string, number>();
	let total = 0;

	for (const session of sessions) {
		if (new Date(session.logonTime).getTime() < start) continue;

		const hours = sessionMinutes(session) / 60;
		total += hours;
		if (session.facility) perFacility.set(session.facility, (perFacility.get(session.facility) ?? 0) + hours);
	}

	return { month, total, facilities: [...perFacility].map(([name, hours]) => ({ name, hours })).sort(byHours) };
}
