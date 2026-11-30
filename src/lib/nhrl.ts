export interface Competition {
	name: string;
	location: string;
	date: string;
	fights: number;
	wins: number;
	losses: number;
	kos: number;
	kod: number;
	outcome?: string;
}

export interface NhrlEvent {
	date: string;
	reached: string;
	fights: number;
	wins: number;
	losses: number;
	kos: number;
	kod: number;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };

function cellText(html: string): string {
	return html
		.replace(/<[^>]*>/g, '')
		.replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (_, name: string) => ENTITIES[name])
		.replace(/\s+/g, ' ')
		.trim();
}

function rowCells(row: string): string[] {
	return [...row.matchAll(/<(t[hd])[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => cellText(m[2]));
}

/** Reads the per-event "Events" table that the NHRL wiki's Bot Stats template renders. */
export function parseNhrlEvents(html: string): NhrlEvent[] {
	const anchor = html.indexOf('id="Events"');
	if (anchor < 0) return [];
	const headingEnd = html.indexOf('</h3>', anchor);
	const tableStart = html.indexOf('<table', headingEnd);
	const nextHeading = html.slice(headingEnd).search(/<h[1-6][\s>]/);
	if (tableStart < 0 || (nextHeading >= 0 && headingEnd + nextHeading < tableStart)) return [];
	const table = html.slice(tableStart, html.indexOf('</table>', tableStart));

	const [header, ...rows] = table.split(/<tr[\s>]/).slice(1).map(rowCells);
	const columns = header.map((h) => h.toLowerCase());
	const col = (name: string) => {
		const i = columns.indexOf(name);
		if (i < 0) throw new Error(`NHRL events table has no "${name}" column`);
		return i;
	};
	const idx = { date: col('date'), reached: col('reached'), fights: col('fights'), w: col('w'), l: col('l'), kos: col('kos'), kod: col("ko'd") };

	const events: NhrlEvent[] = [];
	for (const cells of rows) {
		const nums = [idx.fights, idx.w, idx.l, idx.kos, idx.kod].map((i) => Number.parseInt(cells[i] ?? '', 10));
		if (!monthKey(cells[idx.date] ?? '') || nums.some(Number.isNaN)) continue;
		const [fights, wins, losses, kos, kod] = nums;
		events.push({ date: cells[idx.date], reached: cells[idx.reached] ?? '', fights, wins, losses, kos, kod });
	}
	return events;
}

/** A bot can span several wiki pages; MediaWiki titles never contain "|". */
export function nhrlPages(value: string | null | undefined): string[] {
	return (value ?? '').split('|').map((p) => p.trim()).filter(Boolean);
}

/** "Mar 18, 2023", "March 18, 2023" and "Oct 2025" all become "2023-02" style keys. */
export function monthKey(date: string): string | null {
	const m = date.match(/\b([A-Za-z]{3})[A-Za-z]*\.?\s+(?:\d{1,2},?\s+)?(\d{4})\b/);
	if (!m) return null;
	const month = MONTHS.findIndex((name) => name.slice(0, 3).toLowerCase() === m[1].toLowerCase());
	return month < 0 ? null : `${m[2]}-${String(month + 1).padStart(2, '0')}`;
}

function shortDate(date: string): string {
	return date.replace(/^([A-Za-z]{3})[A-Za-z]*/, '$1');
}

/**
 * Updates NHRL entries from the wiki and adds missing NHRL events. Hand-written names and
 * outcomes are kept, and entries from other competitions are left alone.
 */
export function mergeNhrlEvents(existing: Competition[], events: NhrlEvent[]): Competition[] {
	const merged = existing.map((c) => ({ ...c }));
	const used = new Set<Competition>();
	for (const ev of events) {
		const key = monthKey(ev.date);
		const stats = { fights: ev.fights, wins: ev.wins, losses: ev.losses, kos: ev.kos, kod: ev.kod };
		const match = merged.find((c) => !used.has(c) && /nhrl/i.test(c.name) && monthKey(c.date) === key);
		if (match) {
			used.add(match);
			Object.assign(match, stats, { date: shortDate(ev.date) });
			if (!match.outcome) match.outcome = ev.reached;
		} else {
			const [year, month] = (key ?? '').split('-');
			const added = {
				name: `NHRL ${MONTHS[Number(month) - 1]} ${year}`,
				location: 'Norwalk, CT',
				date: shortDate(ev.date),
				...stats,
				outcome: ev.reached
			};
			used.add(added);
			merged.push(added);
		}
	}
	return merged
		.map((c, i) => ({ c, i, key: monthKey(c.date) ?? '9999' }))
		.sort((a, b) => a.key.localeCompare(b.key) || a.i - b.i)
		.map(({ c }) => c);
}
