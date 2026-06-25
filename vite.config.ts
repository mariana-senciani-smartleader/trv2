import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // yalc pushes não invalidam o pre-bundle de deps · sem exclude, mudanças no
  // @smartleader/ui via yalc não chegam ao browser sem matar `.vite/deps/`
  optimizeDeps: {
    exclude: ['@smartleader/ui'],
    // @smartleader/ui (excluído acima) importa @tiptap/react, que por sua vez
    // importa use-sync-external-store · um pacote CJS. Sem o pre-bundle dessas
    // entradas o browser recebe o CJS cru e quebra com "does not provide an
    // export named useSyncExternalStore". Incluir força o Vite a convertê-las
    // pra ESM com named exports.
    include: [
      'use-sync-external-store/shim/index.js',
      'use-sync-external-store/shim/with-selector.js',
    ],
  },
})
