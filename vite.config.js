import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: '/',
  publicDir: false,
  optimizeDeps: {
    exclude: ['three'],
  },
  plugins: [
    {
      name: 'externalize-importmap-three-dev',
      apply: 'serve',
      resolveId(source) {
        if (source === 'three') {
          return { id: 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js', external: true };
        }
        if (source.startsWith('three/addons/')) {
          return {
            id: `https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/${source.slice('three/addons/'.length)}`,
            external: true,
          };
        }
      },
    },
    {
      name: 'clean-urls-dev',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url) {
            const [pathname, search = ''] = req.url.split('?');
            if (pathname === '/drinks' || pathname === '/careers') {
              req.url = `${pathname}.html${search ? `?${search}` : ''}`;
            }
          }
          next();
        });
      },
    },
    {
      name: 'cloudflare-no-rocket-loader',
      transformIndexHtml(html) {
        return html.replace(/<script type="module"/g, '<script type="module" data-cfasync="false"');
      },
    },
  ],
  build: {
    outDir: 'dist',
    assetsDir: 'bundles',
    emptyOutDir: true,
    target: 'es2020',
    cssMinify: true,
    minify: 'esbuild',
    rollupOptions: {
      external: [/^three(\/.*)?$/],
      input: {
        main: resolve(__dirname, 'index.html'),
        drinks: resolve(__dirname, 'drinks.html'),
        careers: resolve(__dirname, 'careers.html'),
      },
    },
  },
});
