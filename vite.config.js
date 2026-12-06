import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Long-lived vendor chunks: they change rarely, so returning visitors keep them
// cached across deploys. Matched by package path only, so a small dependency
// shared with the entry (e.g. use-sync-external-store) is not pulled into a
// lazy chunk, which would make the landing page preload it.
const VENDOR_CHUNKS = {
  react: ['react', 'react-dom', 'react-router', 'react-router-dom', 'scheduler', 'use-sync-external-store', 'zustand'],
  motion: ['framer-motion', 'motion-dom', 'motion-utils'],
  supabase: ['@supabase'],
  charts: ['recharts', 'victory-vendor', 'd3-'],
  grid: ['react-grid-layout', 'react-resizable', 'react-draggable'],
};
const manualChunks = (id) => {
  const path = id.split(String.fromCharCode(92)).join('/');
  const at = path.lastIndexOf('/node_modules/');
  if (at === -1) return undefined;
  const pkgPath = path.slice(at + '/node_modules/'.length);
  return Object.keys(VENDOR_CHUNKS).find((name) =>
    VENDOR_CHUNKS[name].some((pkg) => (pkg.endsWith('-') ? pkgPath.startsWith(pkg) : pkgPath.startsWith(pkg + '/'))),
  );
};

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks,
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'robots.txt', 'icon-192.png', 'icon-512.png'],
      // Let VitePWA inject the manifest link — do not use a static public/manifest.json
      manifest: {
        name: 'FlowDesk',
        short_name: 'FlowDesk',
        description: 'Your personal productivity dashboard',
        id: '/app',
        start_url: '/app',
        scope: '/',
        display: 'standalone',
        background_color: '#0f172a',
        theme_color: '#0f172a',
        orientation: 'portrait-primary',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Take over immediately on install so Safari shows updated content
        skipWaiting: true,
        clientsClaim: true,
        // Precache all build assets
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
        // SPA fallback: serve index.html for all navigation requests
        navigateFallback: '/index.html',
        // Don't intercept Supabase API calls
        navigateFallbackDenylist: [/^\/rest\//, /^\/auth\//, /^\/storage\//],
        // Cache strategy for runtime requests
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: { cacheName: 'google-fonts', expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
        ],
      },
    }),
  ],
});
