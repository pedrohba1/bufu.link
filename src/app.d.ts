// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces

declare global {
	namespace App {
		interface Platform {
			env?: {
				DB?: import('$lib/server/comments').D1Database;
				COMMENT_IP_PEPPER?: string;
				ADMIN_SECRET?: string;
			};
		}
	}
}

export {};
