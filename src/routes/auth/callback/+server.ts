import type { RequestHandler } from './$types';

import { error, redirect } from '@sveltejs/kit';
import { consumeState, createSession, exchangeCode, fetchUser, isLoginConfigured } from '$lib/server/auth';

export const GET: RequestHandler = async ({ cookies, fetch, url }) => {
	if (!isLoginConfigured()) error(503, 'Login is not available right now.');

	const returnTo = consumeState(cookies, url.searchParams.get('state'));
	if (!returnTo) error(400, 'Invalid or expired login attempt. Please try logging in again.');

	// The user denied access, or VATSIM returned an error
	if (url.searchParams.has('error')) redirect(302, returnTo);

	const code = url.searchParams.get('code');
	if (!code) error(400, 'Missing authorization code.');

	try {
		const accessToken = await exchangeCode(fetch, code);
		const user = await fetchUser(fetch, accessToken);
		createSession(cookies, user);
	} catch (err) {
		console.error('[/auth/callback] VATSIM Connect login failed:');
		console.error(err);
		error(502, 'Could not complete login with VATSIM. Please try again later.');
	}

	redirect(302, returnTo);
};
