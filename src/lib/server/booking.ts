import { env } from '$env/dynamic/private';

import { hqEventUrl, type BookableEvent } from '$lib/booking';
import type { MenaEvent, MenaRoster } from '$lib/server/mena';

const FACILITIES = ['DEL', 'GND', 'TWR', 'APP', 'CTR'];
const ALIASES: Record<string, string> = { DEP: 'APP', FSS: 'CTR' };

/** TWR for OKKK_TWR, APP for OKKK_APP / OKKK_DEP, and so on. null when the callsign does not map to a facility. */
export function facilityOf(position: string): string | null {
	const suffix = position.split('_').pop()?.toUpperCase() ?? '';
	const facility = ALIASES[suffix] ?? suffix;
	return FACILITIES.includes(facility) ? facility : null;
}

export interface Access {
	approved: boolean;
	facilities: string[];
}

/** A controller is approved when they are on our home or visiting roster with at least one position. */
export function getAccess(roster: MenaRoster, cid: number | string): Access {
	const controller = [...roster.home, ...roster.visiting].find((c) => c.cid === String(cid));
	const facilities = controller?.positions ?? [];
	return { approved: facilities.length > 0, facilities };
}

/** Controllers need to be approved for the facility of the position. Positions we cannot map need any approval. */
export function canBook(facility: string | null, access: Access) {
	return access.approved && (facility === null || access.facilities.includes(facility));
}

function vaccCodes(roster: MenaRoster) {
	return [roster.vacc, roster.vaccName, env.MENA_VACC_CODE].filter(Boolean).map((code) => code!.toLowerCase());
}

const text = (value: unknown) => (typeof value === 'string' && value ? value : null);

/** Keeps only the positions that belong to our vACC. */
export function toBookable(event: MenaEvent, roster: MenaRoster, access: Access | null): BookableEvent {
	const codes = vaccCodes(roster);

	const positions = (event.atcPositions ?? []).flatMap((raw) => {
		const position = text(raw.position);
		const vacc = text(raw.vacc)?.toLowerCase();

		if (!position || !vacc || !codes.includes(vacc)) return [];

		const facility = facilityOf(position);
		return [{ position, start: text(raw.requiredStart), end: text(raw.requiredEnd), facility, allowed: access ? canBook(facility, access) : false }];
	});

	return {
		id: event.id,
		title: event.title,
		start: event.startIso ?? `${event.date}T${event.startTime}:00.000Z`,
		end: event.endIso ?? `${event.date}T${event.endTime}:00.000Z`,
		hqUrl: hqEventUrl(event.source === 'vatsim' && event.externalId ? `vatsim-${event.externalId}` : event.id),
		airports: event.airports ?? [],
		positions
	};
}
