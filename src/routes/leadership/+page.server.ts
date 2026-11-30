import { db } from '$lib/server/db';
import { leadership, siteSettings } from '$lib/server/schema';
import { and, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const currentBoard = await db.select().from(leadership).where(and(eq(leadership.isCurrent, true), eq(leadership.isAdvisor, false))).orderBy(leadership.sortOrder);
	const advisors = await db.select().from(leadership).where(eq(leadership.isAdvisor, true)).orderBy(leadership.sortOrder);
	const formerBoard = await db.select().from(leadership).where(and(eq(leadership.isCurrent, false), eq(leadership.isAdvisor, false))).orderBy(leadership.sortOrder);
	const row = await db.select().from(siteSettings).where(eq(siteSettings.key, 'leadership_group_photo'));
	const groupPhoto = row[0]?.value ?? '/USINGimg/BOARD25/group.JPG';
	return { currentBoard, advisors, formerBoard, groupPhoto };
};
