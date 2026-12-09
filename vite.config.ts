import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

function lucideTreeShakePlugin(): Plugin {
  const iconMap = new Map<string, string>();
  const barrelPath = path.resolve(__dirname, 'node_modules/lucide-react/dist/esm/lucide-react.js');

  if (fs.existsSync(barrelPath)) {
    const content = fs.readFileSync(barrelPath, 'utf8');
    for (const match of content.matchAll(/export\s*\{([^}]+)\}\s*from\s*['"](\.\/icons\/[^'"]+)['"]/g)) {
      const target = 'lucide-react/dist/esm/' + match[2].slice(2);
      for (const spec of match[1].split(',')) {
        const asMatch = spec.match(/default\s+as\s+(\w+)/);
        if (asMatch) {
          iconMap.set(asMatch[1], target);
        }
      }
    }
  }

  return {
    name: 'lucide-tree-shake',
    enforce: 'pre',
    transform(code, id) {
      const normalizedId = id.replace(/\\/g, '/');
      if (!normalizedId.includes('/src/') || !code.includes('lucide-react') || iconMap.size === 0) {
        return null;
      }

      let changed = false;
      const next = code.replace(
        /import\s*\{([^}]*)\}\s*from\s*['"]lucide-react['"];?/g,
        (full, names: string) => {
          const statements: string[] = [];
          for (const raw of names.split(',')) {
            const item = raw.trim();
            if (!item || item.startsWith('type ') || item === 'LucideIcon') continue;
            const parts = item.split(/\s+as\s+/);
            const orig = parts[0].trim();
            const alias = (parts[1] || parts[0]).trim();
            const target = iconMap.get(orig);
            if (!target) {
              return full;
            }
            statements.push(`import ${alias} from "${target}";`);
          }
          changed = true;
          return statements.join('\n');
        }
      );

      return changed ? { code: next, map: null } : null;
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [lucideTreeShakePlugin(), react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      reportCompressedSize: false,
      assetsInlineLimit: 0,
      cssMinify: 'esbuild',
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        maxParallelFileOps: 2,
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts';
              if (id.includes('motion') || id.includes('framer-motion')) return 'vendor-motion';
              if (id.includes('lucide-react')) return 'vendor-icons';
              if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
