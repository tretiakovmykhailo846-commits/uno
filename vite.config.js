import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

// For styled-components
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: ['babel-plugin-styled-components']
      }
    }),
    nodePolyfills({
      include: ['buffer', 'process'],
      protocolImports: true,
    }),
  ],
  define: {
    'process.env': {}
  },
  resolve: {
    alias: {
      buffer: 'buffer/',
      'styled-components': 'styled-components/dist/styled-components.browser.esm.js'
    }
  },
  server: {
    port: 3000,
    host: true,
    allowedHosts: ['47cb93b6d189.ngrok-free.app']
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
    include: ['styled-components']
  },
  build: {
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
})
