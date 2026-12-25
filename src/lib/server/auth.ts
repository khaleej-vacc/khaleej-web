import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';
import { dev } from '$app/environment';

import { env } from '$env/dynamic/private';

import type { SessionUser } from '$lib/types';

const SESSION_COOKIE = 'khaleej_session';
const STATE_COOKIE = 'vatsim_oauth_state';
const RETURN_COOKIE = 'vatsim_oauth_return';

const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const STATE_MAX_AGE = 60 * 10; // 10 minutes

const SCOPES = ['full_name', 'vatsim_details'];

/** False until all the VATSIM Connect settings exist, so the site keeps working (without login) while they are missing. */
export function isLoginConfigured() {
	return Boolean(env.VATSIM_AUTH_HOSTNAME && env.VATSIM_CLIENT_ID && env.VATSIM_CLIENT_SECRET && env.VATSIM_REDIRECT_URI && env.SESSION_SECRET);
}

const authBase = () => new URL('https://' + env.VATSIM_AUTH_HOSTNAME);

/* ---------- Signed cookie helpers (stateless, no database needed) ---------- */

function sign(payload: string) {
	return createHmac('sha256', env.SESSION_SECRET!).update(payload).digest('base64url');
}

function encode(data: object) {
	const payload = Buffer.from(JSON.stringify(data)).toString('base64url');
	return `${payload}.${sign(payload)}`;
}

function decode<T>(value: string | undefined): T | null {
	if (!value) return null;

	const [payload, signature] = value.split('.');
	if (!payload || !signature) return null;

	const expected = Buffer.from(sign(payload));
	const actual = Buffer.from(signature);
	if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

	try {
		return JSON.parse(Buffer.from(payload, 'base64url').toString());
	} catch {
		return null;
	}
}

const cookieOptions = (maxAge: number) => ({ path: '/', httpOnly: true, secure: !dev, sameSite: 'lax' as const, maxAge });

/* ---------- Session ---------- */

export function getSession(cookies: Cookies): SessionUser | null {
	if (!env.SESSION_SECRET) return null;

	const session = decode<SessionUser & { exp: number }>(cookies.get(SESSION_COOKIE));
	if (!session || session.exp < Date.now() / 1000) return null;

	const { exp: _exp, ...user } = session;
	return user;
}

export function createSession(cookies: Cookies, user: SessionUser) {
	const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE;
	cookies.set(SESSION_COOKIE, encode({ ...user, exp }), cookieOptions(SESSION_MAX_AGE));
}

export function destroySession(cookies: Cookies) {
	cookies.delete(SESSION_COOKIE, { path: '/' });
}

/* ---------- OAuth flow ---------- */

/** Only allow same-site relative paths to prevent open redirects. */
export function safeReturnPath(path: string | null | undefined) {
	if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) return '/';
	return path;
}

export function startLogin(cookies: Cookies, returnTo: string | null) {
	const state = randomBytes(16).toString('hex');

	cookies.set(STATE_COOKIE, state, cookieOptions(STATE_MAX_AGE));
	cookies.set(RETURN_COOKIE, safeReturnPath(returnTo), cookieOptions(STATE_MAX_AGE));

	const url = new URL('/oauth/authorize', authBase());
	url.searchParams.set('client_id', env.VATSIM_CLIENT_ID!);
	url.searchParams.set('redirect_uri', env.VATSIM_REDIRECT_URI!);
	url.searchParams.set('response_type', 'code');
	url.searchParams.set('scope', SCOPES.join(' '));
	url.searchParams.set('state', state);

	return url;
}

/** Validates the returned state and returns the path to send the user back to. */
export function consumeState(cookies: Cookies, returnedState: string | null) {
	const expected = cookies.get(STATE_COOKIE);
	const returnTo = safeReturnPath(cookies.get(RETURN_COOKIE));

	cookies.delete(STATE_COOKIE, { path: '/' });
	cookies.delete(RETURN_COOKIE, { path: '/' });

	if (!expected || !returnedState) return null;

	const a = Buffer.from(expected);
	const b = Buffer.from(returnedState);
	if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

	return returnTo;
}

export async function exchangeCode(fetch: typeof globalThis.fetch, code: string): Promise<string> {
	const response = await fetch(new URL('/oauth/token', authBase()), {
		method: 'POST',
		headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams({
			grant_type: 'authorization_code',
			client_id: env.VATSIM_CLIENT_ID!,
			client_secret: env.VATSIM_CLIENT_SECRET!,
			redirect_uri: env.VATSIM_REDIRECT_URI!,
			code
		})
	});

	if (!response.ok) throw new Error(`Token exchange failed: ${response.status} ${response.statusText}`);

	const { access_token } = await response.json();
	if (!access_token) throw new Error('Token exchange returned no access token');

	return access_token;
}

export async function fetchUser(fetch: typeof globalThis.fetch, accessToken: string): Promise<SessionUser> {
	const response = await fetch(new URL('/api/user', authBase()), {
		headers: { Accept: 'application/json', Authorization: `Bearer ${accessToken}` }
	});

	if (!response.ok) throw new Error(`User fetch failed: ${response.status} ${response.statusText}`);

	const { data } = await response.json();

	const cid = Number(data?.cid);
	if (!Number.isInteger(cid)) throw new Error('User response did not contain a valid CID');

	return {
		cid,
		name: data.personal?.name_full ?? `CID ${cid}`,
		firstName: data.personal?.name_first ?? null,
		rating: data.vatsim?.rating?.short ?? null,
		ratingLong: data.vatsim?.rating?.long ?? null,
		pilotRating: data.vatsim?.pilotrating?.short ?? null,
		pilotRatingLong: data.vatsim?.pilotrating?.long ?? null,
		region: data.vatsim?.region?.name ?? null,
		division: data.vatsim?.division?.id ?? null,
		divisionName: data.vatsim?.division?.name ?? null,
		subdivision: data.vatsim?.subdivision?.id ?? null,
		subdivisionName: data.vatsim?.subdivision?.name ?? null
	};
}
