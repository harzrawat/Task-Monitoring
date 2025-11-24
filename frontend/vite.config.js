import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), visualizer()],
  server: {
    port: 5173,
  },
  // Environment variables configuration
  define: {
    // Make environment variables available in the app
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV),
  },
})



