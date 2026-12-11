import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [],
  build: {
    outDir: 'build/temp-content',
    sourcemap: mode !== 'production' ? 'inline' : false,
    minify: mode === 'production',
    target: 'es2020',
    rollupOptions: {
      input: 'src/apps/content/index.js',
      output: {
        entryFileNames: 'content.js'
      }
    },
    modulePreload: false
  },
  resolve: {
    alias: {
      '@content': resolve(__dirname, 'src/apps/content'),
      '@offscreen': resolve(__dirname, 'src/apps/offscreen'),
      '@src': resolve(__dirname, 'src'),
      react: 'preact/compat',
      'react-dom': 'preact/compat'
    }
  }
}))
