import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Servido bajo https://<user>.github.io/toolbox/
export default defineConfig({
  base: '/toolbox/',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
        },
      },
    },
  },
})
