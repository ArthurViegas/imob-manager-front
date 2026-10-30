import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // Safari 13+ is still in use by some clients and does not parse all
    // syntax emitted by the default modern Vite target.
    target: 'safari13',
  },
  server: {
    host: true,
  }
})