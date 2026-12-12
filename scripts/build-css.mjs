import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

process.env.RAYON_NUM_THREADS = process.env.RAYON_NUM_THREADS || '1';
process.env.GOMAXPROCS = process.env.GOMAXPROCS || '1';
process.env.UV_THREADPOOL_SIZE = process.env.UV_THREADPOOL_SIZE || '1';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const assetsDir = path.join(distDir, 'assets');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(assetsDir, { recursive: true });

function resolvePkg(pkgName) {
  try {
    return import.meta.resolve(pkgName);
  } catch {
    const req = createRequire(import.meta.resolve('@tailwindcss/vite'));
    return req.resolve(pkgName);
  }
}

const [{ compile }, { Scanner }, { transform }] = await Promise.all([
  import(resolvePkg('@tailwindcss/node')),
  import(resolvePkg('@tailwindcss/oxide')),
  import(resolvePkg('lightningcss')),
]);

const cssEntry = path.join(rootDir, 'src', 'index.css');
const rawCss = fs.readFileSync(cssEntry, 'utf8');

const compiler = await compile(rawCss, {
  base: path.dirname(cssEntry),
  onDependency() {},
});

const scanner = new Scanner({
  sources: [
    { base: path.join(rootDir, 'src'), pattern: '**/*', negated: false },
    { base: rootDir, pattern: 'index.html', negated: false },
  ],
});

const candidates = scanner.scan();
const compiledCss = compiler.build(candidates);

const minified = transform({
  filename: 'index.css',
  code: Buffer.from(compiledCss),
  minify: true,
});

const hash = crypto.createHash('sha256').update(minified.code).digest('hex').slice(0, 8);
const cssFileName = `index-${hash}.css`;
fs.writeFileSync(path.join(assetsDir, cssFileName), minified.code);
fs.writeFileSync(
  path.join(distDir, '.css-manifest.json'),
  JSON.stringify({ cssPath: `assets/${cssFileName}` })
);

console.log(`[build-css] dist/assets/${cssFileName} (${(minified.code.length / 1024).toFixed(1)} kB)`);
