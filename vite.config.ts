import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // Optimize specific heavy dependencies for faster cold starts
  optimizeDeps: {
    include: [
      'three',
      'gsap',
      'react',
      'react-dom',
      'zustand',
      '@react-three/fiber',
      '@react-three/drei',
    ],
  },

  // Support raw import of GLSL shader files
  assetsInclude: ['**/*.glsl', '**/*.vert', '**/*.frag'],

  build: {
    // Target modern browsers for smaller output
    target: 'esnext',
    // Increase chunk size warning threshold for Three.js bundles
    chunkSizeWarningLimit: 2000,
  },

  // Dev server settings
  server: {
    port: 5173,
    host: true,
    open: false,
  },
});
