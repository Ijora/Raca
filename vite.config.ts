/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8')) as { version: string };

// Strict Content-Security-Policy for the built app only (the dev server needs inline scripts for hot reload).
const cspForBuild: Plugin = {
  name: 'raca-csp',
  apply: 'build',
  transformIndexHtml(html) {
    const csp =
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'";
    return html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`);
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), cspForBuild],
  // Relative paths so the built index.html also works from file:// inside Electron.
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  server: {
    // 127.0.0.1 (not "localhost", not 0.0.0.0): Node 18+ resolves "localhost" to IPv6 first,
    // which made wait-on / Electron hang; 0.0.0.0 exposed the dev server to the whole network.
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
});
