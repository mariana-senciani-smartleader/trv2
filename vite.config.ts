import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

const universidadeRoot = (relative: string) =>
  fileURLToPath(new URL(`./src/modules/admin/treinamento/universidade/${relative}`, import.meta.url))

/* Nome de classe de CSS Module legível e ESTÁVEL, em vez do hash default.
 *
 * Duas razões, nesta ordem:
 *
 * 1. Portabilidade. O CSS de tela é a fatia do Nutshell que outro framework
 *    poderia COPIAR em vez de reescrever · com `_row_1yq3g_88` isso é
 *    impossível, com `sl-plan-row` é copiar e colar. Vale ~26% das linhas do
 *    módulo de Metas.
 * 2. Diagnóstico. O seletor de componente do dev mode copia a classe junto com
 *    a origem; nome estável faz o que ele copia servir de referência.
 *
 * Continua sendo CSS Module (invariante 2): o escopo vem do prefixo do arquivo,
 * não de hash. Colisão exigiria duas classes de mesmo nome no mesmo arquivo. */
function scopedName(name: string, filename: string): string {
  const file = filename
    .split(/[\\/]/)
    .pop()!
    .replace(/\.module\.css$/, '')
    .replace(/[^a-zA-Z0-9-]/g, '-');
  return `sl-${file}-${name}`;
}

export default defineConfig({
  plugins: [react()],
  css: {
    modules: { generateScopedName: scopedName },
  },
  resolve: {
    /* dedupe pra evitar duas copias de react/react-dom quando @smartleader/ui
       e linkado via yalc · sem isso, hooks chamados de dentro do package
       linkado caem na copia errada de React e quebram com "Invalid hook call". */
    dedupe: ['react', 'react-dom'],
    alias: {
      /* '@' aponta para o modulo Universidade Corporativa. Herdado do projeto
         original sml_uc (Next.js) onde '@/' resolvia para a raiz. Escopado ao
         subdir do modulo · nada fora dele usa '@/'. */
      '@': universidadeRoot(''),

      /* Shims de APIs do Next.js · permite que codigo migrado continue
         importando `next/image`, `next/link`, `next/navigation` sem precisar
         reescrever ~100 arquivos. Ver lib/next-*-shim.* */
      'next/image': universidadeRoot('lib/next-image-shim.tsx'),
      'next/link': universidadeRoot('lib/next-link-shim.tsx'),
      'next/navigation': universidadeRoot('lib/next-navigation-shim.ts'),
    },
  },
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
