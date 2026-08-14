import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
	resolve: {
		alias: {
			'@src': path.resolve('./src'),
			'$lib': path.resolve('./src/lib'),
			'$lib/server': path.resolve('./src/lib/server')
		}
	},
	test: {
		include: ['src/**/*.test.ts'],
		environment: 'node'
	}
});