import { pgTable, text, integer, boolean, timestamp, json, serial, index, uniqueIndex } from 'drizzle-orm/pg-core';

// ─── Better Auth tables ───────────────────────────────────────────

export const user = pgTable('user', {
	id: text('id').primaryKey(),
	name: text('name').notNull(),
	email: text('email').notNull().unique(),
	emailVerified: boolean('email_verified').notNull().default(false),
	image: text('image'),
	role: text('role').default('user'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

export const session = pgTable('session', {
	id: text('id').primaryKey(),
	expiresAt: timestamp('expires_at').notNull(),
	token: text('token').notNull().unique(),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow(),
	ipAddress: text('ip_address'),
	userAgent: text('user_agent'),
	userId: text('user_id').notNull().references(() => user.id)
});

export const account = pgTable('account', {
	id: text('id').primaryKey(),
	accountId: text('account_id').notNull(),
	providerId: text('provider_id').notNull(),
	userId: text('user_id').notNull().references(() => user.id),
	accessToken: text('access_token'),
	refreshToken: text('refresh_token'),
	idToken: text('id_token'),
	accessTokenExpiresAt: timestamp('access_token_expires_at'),
	refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
	scope: text('scope'),
	password: text('password'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

export const verification = pgTable('verification', {
	id: text('id').primaryKey(),
	identifier: text('identifier').notNull(),
	value: text('value').notNull(),
	expiresAt: timestamp('expires_at').notNull(),
	createdAt: timestamp('created_at').defaultNow(),
	updatedAt: timestamp('updated_at').defaultNow()
});

// ─── Leadership ───────────────────────────────────────────────────

export const leadership = pgTable('leadership', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	image: text('image').notNull().default('/USINGimg/placeholder.png'),
	title: text('title').notNull(),
	stats: json('stats').$type<string[]>().notNull().default([]),
	bio: text('bio').notNull().default(''),
	isCurrent: boolean('is_current').notNull().default(true),
	isAdvisor: boolean('is_advisor').notNull().default(false),
	profileUrl: text('profile_url').notNull().default(''), // e.g. an advisor's KSU faculty page
	sortOrder: integer('sort_order').notNull().default(0),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// ─── Bots (club + personal) ──────────────────────────────────────

export const bots = pgTable('bots', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	slug: text('slug').notNull().unique(),
	image: text('image').notNull().default('/USINGimg/placeholder.png'),
	weight: text('weight').notNull(),
	weapon: text('weapon').notNull().default(''),
	status: text('status').notNull().default('Active'),
	type: text('type').notNull().default('club'), // 'club' or 'personal'
	owner: text('owner'), // for personal bots
	nhrlPage: text('nhrl_page'), // NHRL wiki page titles separated by |; fight records sync from them when set
	description: text('description').default(''), // overview / about text (HTML)
	specs: json('specs').$type<Record<string, string>>().default({}),
	competitions: json('competitions').$type<{
		name: string;
		location: string;
		date: string;
		fights: number;
		wins: number;
		losses: number;
		kos: number;
		kod: number;
		outcome?: string;
	}[]>().default([]),
	team: json('team').$type<{
		role: string;
		name: string;
		history?: string[];
	}[]>().default([]),
	galleryImages: json('gallery_images').$type<string[]>().default([]),
	videos: json('videos').$type<{ src: string; poster?: string }[]>().default([]),
	youtubeLinks: json('youtube_links').$type<{ url: string; label?: string }[]>().default([]),
	mediaCoverage: json('media_coverage').$type<{ text: string; link: string }[]>().default([]),
	tagline: text('tagline').notNull().default(''),
	isFeatured: boolean('is_featured').notNull().default(false),
	backLink: text('back_link').default('/wiki'),
	backLabel: text('back_label').default('Back to Wiki'),
	sortOrder: integer('sort_order').notNull().default(0),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// ─── Projects ─────────────────────────────────────────────────────

export const projects = pgTable('projects', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	slug: text('slug').notNull().unique(),
	icon: text('icon').notNull().default(''),
	image: text('image').notNull().default('/USINGimg/placeholder.png'),
	description: text('description').notNull().default(''),
	about: text('about').notNull().default(''), // rich text / HTML for the about section
	specs: json('specs').$type<Record<string, string>>().default({}),
	team: json('team').$type<{
		role: string;
		name: string;
		history?: string[];
	}[]>().default([]),
	galleryImages: json('gallery_images').$type<string[]>().default([]),
	videos: json('videos').$type<{ src: string; poster?: string }[]>().default([]),
	youtubeLinks: json('youtube_links').$type<{ url: string; label?: string }[]>().default([]),
	mediaCoverage: json('media_coverage').$type<{ text: string; link: string }[]>().default([]),
	sortOrder: integer('sort_order').notNull().default(0),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// ─── Blog / Updates ───────────────────────────────────────────────

export const posts = pgTable('posts', {
	id: serial('id').primaryKey(),
	slug: text('slug').notNull().unique(),
	title: text('title').notNull(),
	date: text('date').notNull(),
	tags: json('tags').$type<string[]>().notNull().default([]),
	excerpt: text('excerpt').notNull().default(''),
	image: text('image').notNull().default(''),
	content: text('content').notNull().default(''), // full post body (markdown/html)
	galleryImages: json('gallery_images').$type<string[]>().default([]),
	videos: json('videos').$type<{ src: string; poster?: string }[]>().default([]),
	youtubeLinks: json('youtube_links').$type<{ url: string; label?: string }[]>().default([]),
	mediaCoverage: json('media_coverage').$type<{ text: string; link: string }[]>().default([]),
	published: boolean('published').notNull().default(false),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// ─── Sponsors ────────────────────────────────────────────────────

export const sponsors = pgTable('sponsors', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	image: text('image').notNull().default(''),
	link: text('link').notNull().default(''),
	sortOrder: integer('sort_order').notNull().default(0),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// ─── Donations ────────────────────────────────────────────────────

export const donations = pgTable('donations', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	sortOrder: integer('sort_order').notNull().default(0),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// ─── Social Links ─────────────────────────────────────────────────

export const socialLinks = pgTable('social_links', {
	id: serial('id').primaryKey(),
	label: text('label').notNull(),
	url: text('url').notNull(),
	sortOrder: integer('sort_order').notNull().default(0),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// ─── Site Settings (key-value) ───────────────────────────────────

export const siteSettings = pgTable('site_settings', {
	key: text('key').primaryKey(),
	value: text('value').notNull().default('')
});

// ─── Publicity / News Coverage ───────────────────────────────────

export const publicity = pgTable('publicity', {
	id: serial('id').primaryKey(),
	title: text('title').notNull(),
	link: text('link').notNull(),
	date: text('date').notNull(),
	image: text('image').notNull().default(''),
	summary: text('summary').notNull().default(''),
	sortOrder: integer('sort_order').notNull().default(0),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

// ─── Events ───────────────────────────────────────────────────────

export const events = pgTable('events', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	slug: text('slug').notNull().unique(),
	tagline: text('tagline').notNull().default(''),
	image: text('image').notNull().default('/USINGimg/placeholder.png'),
	weightClass: text('weight_class').notNull().default(''),
	eventDate: text('event_date').notNull().default(''),
	sortDate: timestamp('sort_date').notNull().defaultNow(),
	doorsTime: text('doors_time').notNull().default(''),
	location: text('location').notNull().default(''),
	address: text('address').notNull().default(''),
	// 'upcoming' | 'past'. Registration gating is registrationOpen, not this.
	status: text('status').notNull().default('upcoming'),
	overview: text('overview').notNull().default(''),
	rulesPdfUrl: text('rules_pdf_url').notNull().default(''),
	rulesLabel: text('rules_label').notNull().default('Download Rules (PDF)'),
	// The waiver shown at registration. waiverPdfUrl takes precedence when set; waiverText
	// is the fallback and the only screen-reader-accessible path when a PDF is a scan, so
	// it should stay filled in even when a PDF is uploaded.
	// Plain text, never HTML: admin-authored content going onto a public page.
	waiverText: text('waiver_text').notNull().default(''),
	waiverPdfUrl: text('waiver_pdf_url').notNull().default(''),
	registrationOpen: boolean('registration_open').notNull().default(false),
	registrationEditDeadline: text('registration_edit_deadline').notNull().default(''),
	memberCode: text('member_code').notNull().default(''),
	competitorPriceId: text('competitor_price_id').notNull().default(''),
	competitorLabel: text('competitor_label').notNull().default('Register to Compete'),
	competitorPrice: text('competitor_price').notNull().default(''),
	competitorNote: text('competitor_note').notNull().default(''),
	capacity: integer('capacity').notNull().default(0), // 0 means unlimited
	spectatorUrl: text('spectator_url').notNull().default(''),
	spectatorLabel: text('spectator_label').notNull().default('Buy Spectator Tickets'),
	spectatorPrice: text('spectator_price').notNull().default(''),
	spectatorNote: text('spectator_note').notNull().default(''),
	schedule: json('schedule').$type<{ time: string; label: string }[]>().notNull().default([]),
	faq: json('faq').$type<{ question: string; answer: string }[]>().notNull().default([]),
	published: boolean('published').notNull().default(false),
	sortOrder: integer('sort_order').notNull().default(0),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

export const sponsorCodes = pgTable('sponsor_codes', {
	id: serial('id').primaryKey(),
	eventId: integer('event_id').notNull().references(() => events.id),
	sponsorName: text('sponsor_name').notNull(),
	tickets: integer('tickets').notNull(),
	code: text('code').notNull(),
	stripeCouponId: text('stripe_coupon_id').notNull(),
	stripePromotionCodeId: text('stripe_promotion_code_id').notNull().unique(),
	active: boolean('active').notNull().default(true),
	createdAt: timestamp('created_at').defaultNow()
});

export const spectatorOrders = pgTable('spectator_orders', {
	id: serial('id').primaryKey(),
	eventId: integer('event_id').notNull().references(() => events.id),
	stripeSessionId: text('stripe_session_id').notNull().unique(),
	stripePaymentIntentId: text('stripe_payment_intent_id'),
	buyerName: text('buyer_name').notNull().default(''),
	email: text('email').notNull().default(''),
	quantity: integer('quantity').notNull(),
	amountTotal: integer('amount_total').notNull(),
	currency: text('currency').notNull(),
	// confirmed | refunded | refund_review (partial refund: staff must review)
	status: text('status').notNull().default('confirmed'),
	createdAt: timestamp('created_at').notNull().defaultNow()
}, (t) => [index('spectator_orders_event_idx').on(t.eventId), index('spectator_orders_payment_idx').on(t.stripePaymentIntentId)]);

export const spectatorTickets = pgTable('spectator_tickets', {
	id: serial('id').primaryKey(),
	orderId: integer('order_id').notNull().references(() => spectatorOrders.id),
	ordinal: integer('ordinal').notNull(),
	token: text('token').notNull().unique(),
	checkedInAt: timestamp('checked_in_at'),
	checkedInBy: text('checked_in_by')
}, (t) => [uniqueIndex('spectator_tickets_order_ordinal_idx').on(t.orderId, t.ordinal)]);

// ─── Event Registrations ─────────────────────────────────────────

export const registrations = pgTable('registrations', {
	id: serial('id').primaryKey(),
	eventId: integer('event_id').notNull().references(() => events.id),
	// 'registered' | 'cancelled'; legacy: 'pending' | 'paid' | 'expired' | 'refunded' | 'member' | 'paid_offline'
	status: text('status').notNull().default('pending'),
	builderName: text('builder_name').notNull(),
	email: text('email').notNull(),
	phone: text('phone').notNull().default(''),
	teamName: text('team_name').notNull().default(''),
	botName: text('bot_name').notNull(),
	weaponType: text('weapon_type').notNull().default(''),
	botPhotoUrl: text('bot_photo_url').notNull().default(''),
	hazardPneumatic: boolean('hazard_pneumatic').notNull().default(false),
	hazardHighMass: boolean('hazard_high_mass').notNull().default(false),
	hazardDocs: json('hazard_docs').$type<{ name: string; url: string }[]>().notNull().default([]),
	hazardStatus: text('hazard_status').notNull().default('not_required'),
	hazardReviewNote: text('hazard_review_note').notNull().default(''),
	hazardReviewedAt: timestamp('hazard_reviewed_at'),
	notes: text('notes').notNull().default(''),
	waiverAck: boolean('waiver_ack').notNull().default(false),
	ageAck: boolean('age_ack').notNull().default(false),
	stripeSessionId: text('stripe_session_id').unique(),
	stripePaymentIntentId: text('stripe_payment_intent_id'),
	amountTotal: integer('amount_total'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	paidAt: timestamp('paid_at')
}, (table) => [
	index('registrations_event_id_idx').on(table.eventId)
]);

// Store hashes of email links and browser sessions, never their bearer tokens.
export const registrationAccess = pgTable('registration_access', {
	tokenHash: text('token_hash').primaryKey(),
	eventId: integer('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
	email: text('email').notNull(),
	expiresAt: timestamp('expires_at').notNull(),
	sessionHash: text('session_hash').unique(),
	sessionExpiresAt: timestamp('session_expires_at'),
	usedAt: timestamp('used_at')
}, (table) => [index('registration_access_expiry_idx').on(table.expiresAt)]);

export const registrationEditAudit = pgTable('registration_edit_audit', {
	id: serial('id').primaryKey(),
	registrationId: integer('registration_id').notNull().references(() => registrations.id, { onDelete: 'cascade' }),
	before: json('before').notNull(),
	after: json('after').notNull(),
	createdAt: timestamp('created_at').notNull().defaultNow()
}, (table) => [index('registration_edit_audit_registration_idx').on(table.registrationId)]);
