import { cp, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const buildDir = path.resolve('build');
const prerenderedIndex = path.join(buildDir, 'prerendered', 'index.html');
const targetIndex = path.join(buildDir, 'index.html');

if (!existsSync(prerenderedIndex)) {
	console.warn('[prepare-cloudflare-build] No prerendered index found, skipping.');
	process.exit(0);
}

await mkdir(buildDir, { recursive: true });
await cp(prerenderedIndex, targetIndex);

console.log('[prepare-cloudflare-build] Copied build/prerendered/index.html -> build/index.html');
