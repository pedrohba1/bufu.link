import type { Handle } from '@sveltejs/kit';
import { dev } from '$app/environment';

const LONG_CACHE_HEADER = 'public, max-age=31536000, immutable';
const STATIC_ASSET_PATTERN = /\.(svg|webp|png|jpe?g|avif|ico)$/;

export const handle: Handle = async ({ event, resolve }) => {
  const response = await resolve(event);

  if (!dev && STATIC_ASSET_PATTERN.test(event.url.pathname)) {
    response.headers.set('cache-control', LONG_CACHE_HEADER);
  }

  return response;
};
