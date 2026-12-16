import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'

// Patch realpathSync.native to fall back to non-native on Windows paths with spaces
// This fixes the EPERM error caused by Windows reparse points and paths with spaces
const _native = fs.realpathSync.native
fs.realpathSync.native = function(p: fs.PathLike, options?: BufferEncoding | { encoding: BufferEncoding }): string {
  try {
    return _native(p, options as BufferEncoding)
  } catch {
    return fs.realpathSync(p, options as BufferEncoding)
  }
} as typeof fs.realpathSync.native

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  server: {
    fs: {
      strict: false,
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: false,
      },
    },
  },
})
