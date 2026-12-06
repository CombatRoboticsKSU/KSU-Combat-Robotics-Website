export type SiteRole = 'admin' | 'user';

export function parseRoleIds(raw: string | undefined): string[] {
	return (raw ?? '')
		.split(',')
		.map((id) => id.trim())
		.filter(Boolean);
}

export function siteRoleFromDiscordRoles(memberRoleIds: string[], adminRoleIds: string[]): SiteRole {
	return memberRoleIds.some((id) => adminRoleIds.includes(id)) ? 'admin' : 'user';
}

export async function fetchGuildMemberRoles(accessToken: string, guildId: string): Promise<string[]> {
	try {
		const res = await fetch(`https://discord.com/api/users/@me/guilds/${guildId}/member`, {
			headers: { authorization: `Bearer ${accessToken}` }
		});
		if (!res.ok) return [];
		const member: { roles?: unknown } = await res.json();
		return Array.isArray(member.roles) ? member.roles.filter((r): r is string => typeof r === 'string') : [];
	} catch {
		return [];
	}
}
