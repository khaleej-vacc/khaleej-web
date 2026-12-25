export interface BookablePosition {
	position: string;
	start: string | null; // HH:MM, UTC
	end: string | null; // HH:MM, UTC
	facility: string | null;
	allowed: boolean;
}

export interface BookableEvent {
	id: string;
	title: string;
	start: string; // ISO, UTC
	end: string; // ISO, UTC
	hqUrl: string;
	airports: string[];
	positions: BookablePosition[];
}

export function formatEventDate(iso: string) {
	return new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function formatEventTimes(startIso: string, endIso: string) {
	const time = (iso: string) => new Date(iso).toISOString().slice(11, 16);
	return `${time(startIso)} – ${time(endIso)} UTC`;
}

/** The key HQ uses for an event: the VATSIM event id as `vatsim-<n>` for mirrored events, the event id otherwise. */
export function hqEventUrl(key: string) {
	return `https://hq.vatsim.me/events/${encodeURIComponent(key)}`;
}
