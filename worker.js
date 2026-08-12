import { Server } from './build/server/index.js';
import { manifest } from './build/server/manifest.js';

const server = new Server(manifest);
let serverInitialized = false;

const canBeClientAssetRequest = (pathname) =>
	pathname.startsWith('/_app/') ||
	pathname === '/favicon.ico' ||
	pathname === '/robots.txt' ||
	/\.(?:svg|png|jpe?g|gif|webp|avif|ico|txt|xml|json|css|js|map|woff2?)$/i.test(pathname);

const getAssetPathForRequest = (pathname) => {
	if (pathname === '/') return '/index.html';
	if (canBeClientAssetRequest(pathname)) return `/client${pathname}`;
	return null;
};

const fetchAssetIfAvailable = async (request, env) => {
	if (!env.ASSETS) return null;

	const url = new URL(request.url);
	const assetPath = getAssetPathForRequest(url.pathname);
	if (!assetPath) return null;

	const assetUrl = new URL(request.url);
	assetUrl.pathname = assetPath;
	const assetRequest = new Request(assetUrl.toString(), request);
	const assetResponse = await env.ASSETS.fetch(assetRequest);
	return assetResponse.status === 404 ? null : assetResponse;
};

export default {
	async fetch(request, env, ctx) {
		if (!serverInitialized) {
			await server.init({ env });
			serverInitialized = true;
		}

		const staticHit = await fetchAssetIfAvailable(request, env);
		if (staticHit) return staticHit;

		const response = await server.respond(request, {
			platform: {
				env,
				context: ctx,
				caches: globalThis.caches,
				cf: request.cf
			},
			getClientAddress: () => request.headers.get('cf-connecting-ip') ?? ''
		});

		if (response.status !== 404) return response;

		const fallbackAsset = await fetchAssetIfAvailable(request, env);
		if (fallbackAsset) return fallbackAsset;

		return response;
	},

	async scheduled(controller, env, ctx) {
		ctx.waitUntil(
			(async () => {
				if (!serverInitialized) {
					await server.init({ env });
					serverInitialized = true;
				}

				const url = `https://bufu.link/api/internal/feeds/check?secret=${encodeURIComponent(env.ADMIN_SECRET || '')}`;
				const request = new Request(url, { method: 'POST' });

				try {
					const response = await server.respond(request, {
						platform: { env, context: ctx, caches: globalThis.caches, cf: {} },
						getClientAddress: () => '127.0.0.1'
					});
					const body = await response.json();
					console.log('[scheduled] Feed check result:', JSON.stringify(body));
				} catch (cause) {
					console.error('[scheduled] Feed check failed:', cause);
				}
			})()
		);
	}
};
