import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icon-192.png', 'icon-512.png'],
    manifest: {
      name: 'The Fifth Shard', short_name: 'Fifth Shard', start_url: './', scope: './',
      display: 'fullscreen', orientation: 'landscape', background_color: '#120d24', theme_color: '#120d24',
      icons: [192, 512].map(n => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any maskable' }))
    },
    workbox: { globPatterns: ['**/*.{js,css,html,png,jpg,mp3,webmanifest}'], maximumFileSizeToCacheInBytes: 6000000, runtimeCaching: [{ urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//, handler: 'StaleWhileRevalidate' }] }
  })]
});
