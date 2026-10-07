import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => {
  const apiProxyTarget = process.env.VITE_DEV_API_PROXY_TARGET ?? 'http://localhost:4200';

  if (command === 'serve') {
    console.info(`[vite] API proxy target: ${apiProxyTarget}`);
  }

  return {
    plugins: [react()],
    server: {
      port: 5174,
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
        },
      },
    },
    build: {
      sourcemap: false,
    },
  };
});
