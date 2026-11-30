import { env } from '$env/dynamic/private';
import { error, json } from '@sveltejs/kit';
import { syncNhrlRecords } from '$lib/server/nhrl-sync';
import type { RequestHandler } from './$types';

// Vercel Cron calls this with "Authorization: Bearer $CRON_SECRET".
export const GET: RequestHandler = async ({ request }) => {
	const secret = env.CRON_SECRET;
	if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) throw error(401, 'Unauthorized');
	return json(await syncNhrlRecords());
};
