import type { RequestHandler } from './$types';

import { error, redirect } from '@sveltejs/kit';
import { isLoginConfigured, startLogin } from '$lib/server/auth';

export const GET: RequestHandler = ({ cookies, url }) => {
	if (!isLoginConfigured()) error(503, 'Login is not available right now.');

	redirect(302, startLogin(cookies, url.searchParams.get('redirect')));
};
