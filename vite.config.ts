import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

const universidadeRoot = (relative: string) =>
  fileURLToPath(new URL(`./src/modules/admin/treinamento/universidade/${relative}`, import.meta.url))

/* NÃO reintroduzir `css.modules.generateScopedName` aqui.
 *
 * Houve uma versão que trocava o hash do CSS Module por `sl-<arquivo>-<classe>`,
 * por duas razões boas: portabilidade (CSS copiável em vez de `_row_1yq3g_88`) e
 * diagnóstico (o seletor do dev mode copiava um nome estável). O comentário dela
 * dizia que colisão "exigiria duas classes de mesmo nome no mesmo arquivo", e
 * esse era o erro: a chave do escopo virava o BASENAME do arquivo, então dois
 * `settings.module.css` em pastas diferentes passavam a escrever a mesma classe.
 *
 * Medido antes de remover: 27 classes colidindo, em 5 nomes de arquivo ·
 * `SmartFilterSheet` (14, entre Metas, Indicações e Potencial), `Toast` (6, com
 * o PDI), `ReportsPanel` (4), `SectionCard` (2) e `settings` (1). A última é a
 * que machucava de verdade, porque alcança o que já está em produção: em
 * `/goals/okrs/settings` a barra do OKR herdava `left: 95px` e `z-index: 120` do
 * Metas, contra os `0` e `30` dela.
 *
 * Hash não é um detalhe feio do CSS Module · é o que faz dele um módulo. A
 * portabilidade e o diagnóstico continuam valendo como objetivo, mas precisam
 * sair de um mecanismo que não derrube o escopo (um prefixo pelo CAMINHO, não
 * pelo nome do arquivo, por exemplo) · e isso é trabalho próprio, não um
 * parâmetro de config. */

export default defineConfig({
  plugins: [react()],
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
