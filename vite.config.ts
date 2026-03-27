import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { federation } from '@module-federation/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isMonorepo = existsSync(path.resolve(__dirname, '../../libs'));

export default defineConfig({
  server: {
    port: 4003,
    origin: 'http://localhost:4003',
  },
  preview: {
    port: 4103,
  },
  resolve: {
    alias: isMonorepo
      ? {
          '@nashta-hajj/shared-types': path.resolve(
            __dirname,
            '../../libs/shared-types/src/index.ts'
          ),
          '@nashta-hajj/shared-api': path.resolve(__dirname, '../../libs/shared-api/src/index.ts'),
          '@nashta-hajj/ui-kit': path.resolve(__dirname, '../../libs/ui-kit/src/index.ts'),
          '@nashta-hajj/mock-api': path.resolve(__dirname, '../../libs/mock-api/src/index.ts'),
          '@nashta-hajj/shared-components': path.resolve(
            __dirname,
            '../../libs/shared-components/src/index.ts'
          ),
          '@nashta-hajj/shared-monitoring': path.resolve(
            __dirname,
            '../../libs/shared-monitoring/src/index.ts'
          ),
        }
      : undefined,
  },
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'docsmfe',
      filename: 'remoteEntry.js',
      manifest: true,
      dts: false,
      exposes: {
        './App': './src/App.tsx',
        './styles': './src/styles.css',
        './theme': './src/theme.css',
      },
      shared: {
        react: { singleton: true, requiredVersion: '^19.0.0' },
        'react-dom': { singleton: true, requiredVersion: '^19.0.0' },
        'react/': { singleton: true },
        'react-dom/': { singleton: true },
        'react-router-dom': { singleton: true, requiredVersion: '^7.0.0' },
        zustand: { singleton: true },
        'use-sync-external-store': { singleton: true, requiredVersion: '^1.0.0' },
        '@nashta-hajj/shared-types': { singleton: true },
      },
    }),
  ],
  build: {
    target: 'chrome89',
    modulePreload: false,
    minify: true,
  },
});
