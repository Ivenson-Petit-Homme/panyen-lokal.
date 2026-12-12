import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');

if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, distDir, { recursive: true });
}

const metaPath = path.join(distDir, '.esbuild-meta.json');
const cssManifestPath = path.join(distDir, '.css-manifest.json');

const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
let entryJsRel = null;
for (const [outPath, info] of Object.entries(meta.outputs || {})) {
  if (info.entryPoint && outPath.endsWith('.js')) {
    entryJsRel = path.relative(distDir, path.resolve(rootDir, outPath)).replace(/\\/g, '/');
    break;
  }
}

if (!entryJsRel) {
  throw new Error('[finalize-dist] Could not locate built entry JS bundle in .esbuild-meta.json.');
}

let cssRel = null;
if (fs.existsSync(cssManifestPath)) {
  cssRel = JSON.parse(fs.readFileSync(cssManifestPath, 'utf8')).cssPath;
}

fs.rmSync(metaPath, { force: true });
fs.rmSync(cssManifestPath, { force: true });

let html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
html = html.replace(
  /<script\s+type=["']module["']\s+src=["']\/src\/main\.tsx["']\s*><\/script>/i,
  `<script type="module" crossorigin src="/${entryJsRel}"></script>`
);

if (cssRel) {
  html = html.replace(
    '</head>',
    `    <link rel="stylesheet" crossorigin href="/${cssRel}" />\n  </head>`
  );
}

fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');
console.log(`[finalize-dist] Wrote dist/index.html -> /${entryJsRel}${cssRel ? ` + /${cssRel}` : ''}`);
