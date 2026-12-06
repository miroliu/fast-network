import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 6888,
    open: true,
    host: true
  },
  build: {
    outDir: 'dist',
    // Cloudflare Pages / Workers 静态托管，产物保持可 gzip/brotli 压缩
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // 手动分包，避免单个 chunk 过大
        manualChunks: {
          react: ['react', 'react-dom'],
          router: ['react-router-dom'],
          motion: ['framer-motion'],
          icons: ['lucide-react'],
          d3: ['d3']
        }
      }
    }
  }
})
