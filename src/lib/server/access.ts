import { getVaccRoster } from '$lib/server/mena';
import { getAccess } from '$lib/server/booking';

export interface MemberAccess {
	approved: boolean;
}

/**
 * What a logged-in member is allowed to do, worked out from MENA HQ's roster.
 * If HQ cannot be reached, the member simply gets no extra access.
 */
export async function getMemberAccess(fetch: typeof globalThis.fetch, cid: number | string): Promise<MemberAccess> {
	try {
		return { approved: getAccess(await getVaccRoster(fetch), cid).approved };
	} catch (err) {
		console.error('[access] Error Fetching Roster:', err);
		return { approved: false };
	}
}
