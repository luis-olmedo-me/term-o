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
      '@styles': resolve(__dirname, 'src/styles'),
      '@content': resolve(__dirname, 'src/apps/content'),
      '@sidepanel': resolve(__dirname, 'src/apps/sidepanel'),
      '@offscreen': resolve(__dirname, 'src/apps/offscreen'),
      '@background': resolve(__dirname, 'src/apps/background'),
      '@configuration': resolve(__dirname, 'src/apps/configuration'),
      '@web-components': resolve(__dirname, 'src/apps/web-components'),
      '@src': resolve(__dirname, 'src'),
      react: 'preact/compat',
      'react-dom': 'preact/compat'
    }
  }
}))
