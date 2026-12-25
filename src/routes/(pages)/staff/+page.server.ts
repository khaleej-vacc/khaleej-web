import type { PageServerLoad } from './$types';
import type { StaffMember } from '$lib/types';

import { CDN_HOSTNAME } from '$env/static/private';
import { staff as localStaff } from '$lib/data/staff';

export const load: PageServerLoad = async ({ fetch, url }) => {
	// The staff list kept in the website's own code takes over as soon as it has entries
	if (localStaff.length > 0) return { staff: localStaff };

	let staff: Array<{ [key: string]: StaffMember[] }> | null = null;

	try {
		const cdn = new URL('https://' + CDN_HOSTNAME);
		const response = await fetch(new URL('/staff/roster.json', cdn));

		if (!response.ok) throw new Error(`[${url.pathname}] Error Fetching Staff Roster: ${response.status}: ${response.statusText}`);

		staff = await response.json();
	} catch (err) {
		// We only log the error as the data is sent as null to the client
		console.error(`[${url.pathname}] Error Fetching Staff Roster:`);
		console.error(err);
	}

	return { staff };
};
