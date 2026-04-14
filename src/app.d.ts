// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces

declare global {
	namespace App {
		interface Platform {
			env?: {
				COMMENTS_DB?: import('$lib/server/comments').D1Database;
				COMMENT_IP_PEPPER?: string;
			};
		}
	}
}

export {};
