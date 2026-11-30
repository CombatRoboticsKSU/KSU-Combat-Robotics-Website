import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mergeNhrlEvents, monthKey, nhrlPages, parseNhrlEvents, type Competition } from '../src/lib/nhrl.ts';

const row = (cells: string[]) => `<tr>\n${cells.map((c) => `<td>${c}\n</td>`).join('\n')}</tr>`;
const page = `
<h3><span class="mw-headline" id="Events">Events</span><span class="mw-editsection">[edit]</span></h3>
<table class="wikitable">
<tbody><tr>
<th>Date\n</th><th>Fought as\n</th><th>Reached\n</th><th>Place\n</th><th>Fights\n</th><th>W\n</th><th>L\n</th><th>KOs\n</th><th>KO'd \n</th></tr>
${row(['May 14, 2022', 'Test Bot', 'Elimination Round 2', '', '2', '0', '2', '0', '2'])}
${row(['September 17, 2022', '', 'Elimination Round 4', '', '5', '3', '2', '3', '1'])}
${row(['TBD', '', '', '', '', '', '', '', ''])}
</tbody></table>
<h3><span class="mw-headline" id="Opponents">Opponents</span></h3>
<table class="wikitable"><tbody><tr><th>Opponent</th></tr></tbody></table>`;

test('parses the per-event table and skips rows without numbers', () => {
	assert.deepEqual(parseNhrlEvents(page), [
		{ date: 'May 14, 2022', reached: 'Elimination Round 2', fights: 2, wins: 0, losses: 2, kos: 0, kod: 2 },
		{ date: 'September 17, 2022', reached: 'Elimination Round 4', fights: 5, wins: 3, losses: 2, kos: 3, kod: 1 }
	]);
});

test('returns nothing for a stub page without stats', () => {
	assert.deepEqual(parseNhrlEvents('<p>Images coming soon!</p>'), []);
	assert.deepEqual(parseNhrlEvents('<h3 id="Events">Events</h3><h3>Gallery</h3><table><tr><th>x</th></tr></table>'), []);
});

test('fails loudly when the table columns change', () => {
	assert.throws(() => parseNhrlEvents(page.replace('<th>W\n</th>', '<th>Wins\n</th>')), /"w" column/);
});

test('reads month keys from full, short and day-less dates', () => {
	assert.equal(monthKey('September 17, 2022'), '2022-09');
	assert.equal(monthKey('Sep 17, 2022'), '2022-09');
	assert.equal(monthKey('Oct 2025'), '2025-10');
	assert.equal(monthKey('soon'), null);
});

test('updates NHRL stats, keeps hand-written text and other events, adds new events in order', () => {
	const existing: Competition[] = [
		{ name: 'XtremeBots 2024', location: 'Dayton, Ohio', date: 'Mar 22, 2024', fights: 3, wins: 0, losses: 3, kos: 0, kod: 3 },
		{ name: 'NHRL May 2022', location: 'Norwalk, CT', date: 'May 2022', fights: 2, wins: 0, losses: 2, kos: 0, kod: 0, outcome: '5th Place' }
	];
	const merged = mergeNhrlEvents(existing, parseNhrlEvents(page));

	assert.deepEqual(merged, [
		{ name: 'NHRL May 2022', location: 'Norwalk, CT', date: 'May 14, 2022', fights: 2, wins: 0, losses: 2, kos: 0, kod: 2, outcome: '5th Place' },
		{ name: 'NHRL September 2022', location: 'Norwalk, CT', date: 'Sep 17, 2022', fights: 5, wins: 3, losses: 2, kos: 3, kod: 1, outcome: 'Elimination Round 4' },
		existing[0]
	]);
	assert.equal(existing[1].kod, 0, 'input is not mutated');
	assert.deepEqual(mergeNhrlEvents(merged, parseNhrlEvents(page)), merged, 'second sync is a no-op');
});

test('splits several wiki pages on |', () => {
	assert.deepEqual(nhrlPages(' Flash-BANG | Flashbang 12lb |'), ['Flash-BANG', 'Flashbang 12lb']);
	assert.deepEqual(nhrlPages(null), []);
});

test('keeps two same-month events from different pages as separate entries', () => {
	const ev = { date: 'July 16, 2022', reached: 'Final', fights: 3, wins: 3, losses: 0, kos: 3, kod: 0 };
	const once = mergeNhrlEvents([], [ev, { ...ev, fights: 6, wins: 4, losses: 2 }]);
	assert.deepEqual(once.map((c) => c.fights), [3, 6]);
	assert.deepEqual(mergeNhrlEvents(once, [ev, { ...ev, fights: 6, wins: 4, losses: 2 }]), once);
});
