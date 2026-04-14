import { Server } from './build/server/index.js';
import { manifest } from './build/server/manifest.js';

const server = new Server(manifest);
let serverInitialized = false;

const canBeAssetRequest = (pathname) =>
	pathname.startsWith('/_app/') ||
	pathname === '/favicon.ico' ||
	pathname === '/robots.txt' ||
	/\.(?:svg|png|jpe?g|gif|webp|avif|ico|txt|xml|json|css|js|map|woff2?)$/i.test(pathname);

export default {
	async fetch(request, env, ctx) {
		if (!serverInitialized) {
			await server.init({ env });
			serverInitialized = true;
		}

		const url = new URL(request.url);
		if (canBeAssetRequest(url.pathname) && env.ASSETS) {
			const assetResponse = await env.ASSETS.fetch(request);
			if (assetResponse.status !== 404) return assetResponse;
		}

		const response = await server.respond(request, {
			platform: {
				env,
				context: ctx,
				caches,
				cf: request.cf
			},
			getClientAddress: () => request.headers.get('cf-connecting-ip') ?? ''
		});

		if (response.status === 404 && env.ASSETS) {
			const assetResponse = await env.ASSETS.fetch(request);
			if (assetResponse.status !== 404) return assetResponse;
		}

		return response;
	}
};
