import { db } from '$lib/server/db';
import { bots } from '$lib/server/schema';
import { and, eq, isNotNull, ne } from 'drizzle-orm';
import { mergeNhrlEvents, nhrlPages, parseNhrlEvents, type Competition, type NhrlEvent } from '$lib/nhrl';

const WIKI_API = 'https://wiki.nhrl.io/wiki/api.php';

export async function fetchNhrlEvents(page: string): Promise<NhrlEvent[]> {
	const url = new URL(WIKI_API);
	url.search = new URLSearchParams({ action: 'parse', page, prop: 'text', redirects: '1', format: 'json', formatversion: '2' }).toString();
	const res = await fetch(url, { headers: { 'user-agent': 'bot-record-sync/1.0' }, signal: AbortSignal.timeout(10_000) });
	if (!res.ok) throw new Error(`NHRL wiki returned HTTP ${res.status}`);
	const body = (await res.json()) as { parse?: { text?: string }; error?: { info?: string } };
	if (body.error) throw new Error(`NHRL wiki: ${body.error.info ?? 'unknown error'}`);
	if (!body.parse?.text) throw new Error('NHRL wiki returned no page content');
	return parseNhrlEvents(body.parse.text);
}

export interface SyncResult {
	updated: string[];
	unchanged: string[];
	failed: { name: string; error: string }[];
}

export async function syncNhrlRecords(botId?: number): Promise<SyncResult> {
	const linked = and(isNotNull(bots.nhrlPage), ne(bots.nhrlPage, ''));
	const rows = await db
		.select({ id: bots.id, name: bots.name, nhrlPage: bots.nhrlPage, competitions: bots.competitions })
		.from(bots)
		.where(botId === undefined ? linked : and(linked, eq(bots.id, botId)));

	const result: SyncResult = { updated: [], unchanged: [], failed: [] };
	for (const bot of rows) {
		try {
			const events: NhrlEvent[] = [];
			for (const page of nhrlPages(bot.nhrlPage)) events.push(...(await fetchNhrlEvents(page)));
			const current = (bot.competitions ?? []) as Competition[];
			const merged = mergeNhrlEvents(current, events);
			if (JSON.stringify(merged) === JSON.stringify(current)) {
				result.unchanged.push(bot.name);
				continue;
			}
			await db.update(bots).set({ competitions: merged, updatedAt: new Date() }).where(eq(bots.id, bot.id));
			result.updated.push(bot.name);
		} catch (err) {
			result.failed.push({ name: bot.name, error: err instanceof Error ? err.message : String(err) });
		}
	}
	return result;
}
