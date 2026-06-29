import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // yalc pushes não invalidam o pre-bundle de deps · sem exclude, mudanças no
  // @smartleader/ui via yalc não chegam ao browser sem matar `.vite/deps/`
  optimizeDeps: {
    exclude: ['@smartleader/ui'],
    // @smartleader/ui externaliza Tiptap/ProseMirror/floating-ui (ficam como deps
    // dele). Como o pacote é excluído acima, o vite só os descobre lazy e trava
    // bundlando (o @tiptap/pm só tem subpath exports · scanner engasga). Pré-incluir
    // com os subpaths explícitos faz o optimize rodar determinístico no startup.
    include: [
      '@tiptap/react',
      '@tiptap/core',
      '@tiptap/starter-kit',
      '@tiptap/extension-image',
      '@tiptap/extension-text-align',
      '@tiptap/extension-placeholder',
      '@tiptap/pm/state',
      '@tiptap/pm/view',
      '@tiptap/pm/model',
      '@tiptap/pm/transform',
      '@tiptap/pm/commands',
      '@tiptap/pm/keymap',
      '@tiptap/pm/schema-list',
      '@tiptap/pm/dropcursor',
      '@tiptap/pm/gapcursor',
      '@tiptap/pm/history',
      '@floating-ui/react',
    // @smartleader/ui (excluído acima) importa @tiptap/react, que por sua vez
    // importa use-sync-external-store · um pacote CJS. Sem o pre-bundle dessas
    // entradas o browser recebe o CJS cru e quebra com "does not provide an
    // export named useSyncExternalStore". Incluir força o Vite a convertê-las
    // pra ESM com named exports.
      'use-sync-external-store/shim/index.js',
      'use-sync-external-store/shim/with-selector.js',
    ],
  },
})
