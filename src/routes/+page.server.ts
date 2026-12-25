import type { PageServerLoad } from './$types';

import { getMonthHours } from '$lib/server/stats';

export const load: PageServerLoad = async ({ fetch, url }) => {
	let monthHours = null;

	try {
		monthHours = await getMonthHours(fetch);
	} catch (err) {
		// We only log the error as the data is sent as null to the client
		console.error(`[${url.pathname}] Error Fetching Monthly Hours:`);
		console.error(err);
	}

	return { monthHours };
};
