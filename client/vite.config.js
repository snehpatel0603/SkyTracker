import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig(({ mode }) => {
  const demo = mode === 'demo';
  const sourceAlias = { find: '@', replacement: path.resolve(__dirname, 'src') };

  return {
    plugins: [vue()],
    resolve: {
      alias: demo
        ? [
            { find: /^@\/stores\/flights$/, replacement: path.resolve(__dirname, 'demo/flights.js') },
            sourceAlias,
          ]
        : [sourceAlias],
    },
    ...(demo ? {
      root: path.resolve(__dirname, 'demo'),
      base: '/SkyTracker/',
      build: { outDir: path.resolve(__dirname, 'dist-demo'), emptyOutDir: true },
    } : {
      server: {
        port: 5173,
        proxy: {
          '/api': {
            target: 'http://localhost:5001',
            changeOrigin: true,
          },
          '/socket.io': {
            target: 'http://localhost:5001',
            changeOrigin: true,
            ws: true,
          },
        },
      },
    }),
  };
});
