import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Koushik Kidzz Playing Zone',
        short_name: 'Kidzz Zone',
        description: 'A 3D play world for kids',
        theme_color: '#FFC83D',
        background_color: '#BFE6FF',
        display: 'standalone',
        orientation: 'portrait',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,json}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          { urlPattern: /\/assets\/(models|sounds)\/.*\.(glb|mp3|ogg)$/, handler: 'CacheFirst', options: { cacheName: 'kkpz-3d-assets', expiration: { maxEntries: 300 } } },
          { urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/, handler: 'StaleWhileRevalidate', options: { cacheName: 'kkpz-fonts' } },
        ],
      },
    }),
  ],
  build: { chunkSizeWarningLimit: 1500 },
});
