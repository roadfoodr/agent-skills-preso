import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    fs: {
      allow: ['.', '..']
    }
  },
  build: {
    rollupOptions: {
      // no-op -- fs.allow only affects dev server; build uses rolldown
    }
  }
})
