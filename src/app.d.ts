// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			user: import('$lib/types').SessionUser | null;
			approved: boolean;
		}
		interface PageData {
			user: import('$lib/types').SessionUser | null;
		}
		// interface PageState {}
		// interface Platform {}
		namespace Superforms {
			type Message = {
				status: 'error' | 'success';
				text: string;
			};
		}
	}
}

export {};
