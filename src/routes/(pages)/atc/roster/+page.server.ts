import type { PageServerLoad } from './$types';
import type { Controller } from '$lib/types';

import { getVaccRoster, type MenaRosterController } from '$lib/server/mena';

const isApproved = (controller: MenaRosterController) => controller.positions.length > 0;

function toController(controller: MenaRosterController, showNames: boolean): Controller {
	return {
		cid: controller.cid,
		// Names are only sent to the browser for members logged in with VATSIM
		name: showNames ? controller.name : null,
		rating: controller.rating,
		positions: {
			DEL: controller.positions.includes('DEL'),
			GND: controller.positions.includes('GND'),
			TWR: controller.positions.includes('TWR'),
			APP: controller.positions.includes('APP'),
			CTR: controller.positions.includes('CTR')
		}
	};
}

export const load: PageServerLoad = async ({ fetch, url, locals }) => {
	let residents: Controller[] | null = null;
	let visitors: Controller[] | null = null;
	let generatedAt: string | null = null;

	try {
		const roster = await getVaccRoster(fetch);
		const showNames = locals.user !== null;

		// Only list controllers who are approved for at least one position
		residents = roster.home.filter(isApproved).map((controller) => toController(controller, showNames));
		visitors = roster.visiting.filter(isApproved).map((controller) => toController(controller, showNames));
		generatedAt = roster.generatedAt;
	} catch (err) {
		// We only log the error as the data is sent as null to the client
		console.error(`[${url.pathname}] Error Fetching ATC Roster:`);
		console.error(err);
	}

	return { residents, visitors, generatedAt };
};
