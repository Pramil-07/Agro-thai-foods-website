import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: '/',
  publicDir: false,
  plugins: [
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
