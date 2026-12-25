export function formatDuration(minutes: number) {
	const total = Math.round(minutes);
	return `${Math.floor(total / 60)}h ${String(total % 60).padStart(2, '0')}m`;
}

export function formatSessionDate(iso: string) {
	const date = new Date(iso);
	const day = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
	return `${day}, ${date.toISOString().slice(11, 16)} UTC`;
}

/** 1,234 for large totals, one decimal place for small ones. */
export function formatHours(hours: number) {
	return hours < 100 ? hours.toFixed(1) : Math.round(hours).toLocaleString('en-US');
}
