import { build as viteBuild } from 'vite';
import * as esbuild from 'esbuild';

async function runBuild() {
  try {
    console.log('[build-app] Step 1/3: Building Vite frontend...');
    await viteBuild();
  } catch (err) {
    console.error('[build-app] FAILED at Step 1 (vite build):', err?.message || err);
    process.exit(1);
  }

  try {
    console.log('[build-app] Step 2/3: Generating static SEO routes...');
    await import('./prerender-seo.mjs');
  } catch (err) {
    console.error('[build-app] FAILED at Step 2 (prerender-seo):', err?.message || err);
    process.exit(1);
  }

  try {
    console.log('[build-app] Step 3/3: Bundling Express server with esbuild...');
    await esbuild.build({
      entryPoints: ['server.ts'],
      bundle: true,
      platform: 'node',
      format: 'cjs',
      packages: 'external',
      sourcemap: true,
      outfile: 'dist/server.cjs'
    });
    console.log('[build-app] Build completed successfully -> dist/server.cjs');
  } catch (err) {
    console.error('[build-app] FAILED at Step 3 (esbuild server.ts):', err?.message || err);
    process.exit(1);
  }
}

runBuild();
