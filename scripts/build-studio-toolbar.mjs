import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// Build only the canonical DS toolbar. The sibling checkout is older than the
// installed library: syncing the whole package would regress unrelated exports.
// Commit this generated snapshot until the previewControls slot is released.
const repo = new URL('../', import.meta.url)
await build({
  configFile: false,
  root: fileURLToPath(repo),
  plugins: [react()],
  build: {
    lib: {
      entry: fileURLToPath(new URL('../sml-ui/packages/components/src/StudioEditorToolbar/StudioEditorToolbar.tsx', repo)),
      formats: ['es'],
      fileName: () => 'index.js',
      cssFileName: 'style',
    },
    outDir: fileURLToPath(new URL('src/vendor/studio-editor-toolbar', repo)),
    emptyOutDir: false,
    rollupOptions: { external: ['react', 'react/jsx-runtime', 'lucide-react'] },
  },
})
