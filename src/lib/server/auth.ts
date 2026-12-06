import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from './db';
import * as schema from './schema';
import { env } from '$env/dynamic/private';
import { fetchGuildMemberRoles, parseRoleIds, siteRoleFromDiscordRoles } from './discord-roles';

type DiscordProfile = {
	id: string;
	username: string;
	global_name: string | null;
	avatar: string | null;
	email: string | null;
	verified: boolean;
};

const discordEnabled = Boolean(env.DISCORD_CLIENT_ID && env.DISCORD_CLIENT_SECRET);

export const auth = betterAuth({
	secret: env.BETTER_AUTH_SECRET,
	baseURL: env.BETTER_AUTH_URL,
	database: drizzleAdapter(db, {
		provider: 'pg',
		schema
	}),
	emailAndPassword: {
		enabled: true,
		disableSignUp: true
	},
	account: {
		accountLinking: { disableImplicitLinking: true }
	},
	socialProviders: discordEnabled
		? {
				discord: {
					clientId: env.DISCORD_CLIENT_ID ?? '',
					clientSecret: env.DISCORD_CLIENT_SECRET ?? '',
					scope: ['guilds.members.read'],
					overrideUserInfoOnSignIn: true,
					async getUserInfo(tokens) {
						const accessToken = tokens.accessToken;
						if (!accessToken) return null;
						const res = await fetch('https://discord.com/api/users/@me', {
							headers: { authorization: `Bearer ${accessToken}` }
						});
						if (!res.ok) return null;
						const profile: DiscordProfile = await res.json();

						const memberRoles = env.DISCORD_GUILD_ID
							? await fetchGuildMemberRoles(accessToken, env.DISCORD_GUILD_ID)
							: [];
						const role = siteRoleFromDiscordRoles(memberRoles, parseRoleIds(env.DISCORD_ADMIN_ROLE_IDS));

						return {
							user: {
								id: profile.id,
								name: profile.global_name || profile.username,
								email: profile.email,
								emailVerified: profile.verified,
								image: profile.avatar
									? `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png`
									: undefined,
								role
							},
							data: profile
						};
					}
				}
			}
		: {},
	user: {
		additionalFields: {
			role: {
				type: 'string',
				defaultValue: 'user',
				input: false
			}
		}
	}
});

export const discordLoginEnabled = discordEnabled;
