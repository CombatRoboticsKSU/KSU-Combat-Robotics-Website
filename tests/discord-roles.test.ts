import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { fetchGuildMemberRoles, parseRoleIds, siteRoleFromDiscordRoles } from '../src/lib/server/discord-roles.ts';

const realFetch = globalThis.fetch;
afterEach(() => {
	globalThis.fetch = realFetch;
});

test('parses a comma-separated role id list', () => {
	assert.deepEqual(parseRoleIds(' 111, 222 ,,'), ['111', '222']);
	assert.deepEqual(parseRoleIds(undefined), []);
	assert.deepEqual(parseRoleIds(''), []);
});

test('any configured role grants admin, otherwise user', () => {
	const adminRoles = ['111', '222'];
	assert.equal(siteRoleFromDiscordRoles(['999', '222'], adminRoles), 'admin');
	assert.equal(siteRoleFromDiscordRoles(['111'], adminRoles), 'admin');
	assert.equal(siteRoleFromDiscordRoles(['999'], adminRoles), 'user');
	assert.equal(siteRoleFromDiscordRoles(['111'], []), 'user');
});

test('returns guild member roles on success', async () => {
	globalThis.fetch = async () => new Response(JSON.stringify({ roles: ['111', '222'] }), { status: 200 });
	assert.deepEqual(await fetchGuildMemberRoles('token', 'guild'), ['111', '222']);
});

test('fails closed when not in the guild or the request errors', async () => {
	globalThis.fetch = async () => new Response('', { status: 404 });
	assert.deepEqual(await fetchGuildMemberRoles('token', 'guild'), []);

	globalThis.fetch = async () => {
		throw new Error('network');
	};
	assert.deepEqual(await fetchGuildMemberRoles('token', 'guild'), []);

	globalThis.fetch = async () => new Response(JSON.stringify({ nick: 'x' }), { status: 200 });
	assert.deepEqual(await fetchGuildMemberRoles('token', 'guild'), []);
});
