import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // yalc pushes não invalidam o pre-bundle de deps · sem exclude, mudanças no
  // @smartleader/ui via yalc não chegam ao browser sem matar `.vite/deps/`
  optimizeDeps: {
    exclude: ['@smartleader/ui'],
  },
})
