---
title: Contexts · split obrigatório Context.ts + Provider.tsx
updated: 2026-04-25
author: Allan Mineiro
tags: [conventions, react, context, hmr]
related: [react-hooks.md, eslint.md]
---

# Contexts · split obrigatório

Todo Context novo **deve** ser criado em dois arquivos. Não há exceção. Misturar `createContext` e `Provider` no mesmo arquivo quebra Hot Module Replacement silenciosamente.

## Por quê

A regra ESLint `react-refresh/only-export-components` (do plugin `eslint-plugin-react-refresh`) exige que arquivos de componente exportem **apenas componentes**. Se um arquivo exporta um Provider (componente) **e** um Context (não-componente), Fast Refresh detecta que não pode preservar state durante reload e força full reload em todo edit · `npm run dev` parece funcionar mas perde state a cada save.

Sintoma típico · "às vezes o hot reload não funciona". Causa real · está sempre quebrado, mas só fica óbvio quando você nota que o state que digitou sumiu.

## Como fazer (correto)

### Arquivo 1 · `src/contexts/XContext.ts`

Tipos, `createContext`, valor default, constantes/types reexportados. Nada de JSX.

```ts
import { createContext } from 'react';

export type SidebarVariant = 'classic' | 'modern';

export interface SidebarVariantContextValue {
  variant: SidebarVariant;
  setVariant: (v: SidebarVariant) => void;
}

export const SidebarVariantContext = createContext<SidebarVariantContextValue>({
  variant: 'classic',
  setVariant: () => {},
});
```

### Arquivo 2 · `src/contexts/XProvider.tsx`

Apenas o componente Provider. Default export é o Provider, e nada mais é exportado deste arquivo (exceto, opcionalmente, o componente em si).

```tsx
import { useState, useEffect, type ReactNode } from 'react';
import { SidebarVariantContext, type SidebarVariant } from './SidebarVariantContext';

export function SidebarVariantProvider({ children }: { children: ReactNode }) {
  const [variant, setVariant] = useState<SidebarVariant>(() => {
    const stored = localStorage.getItem('sl-sidebar-variant');
    return stored === 'modern' ? 'modern' : 'classic';
  });

  useEffect(() => {
    localStorage.setItem('sl-sidebar-variant', variant);
    document.documentElement.style.setProperty(
      '--sl-sidebar-width',
      variant === 'modern' ? '230px' : '95px',
    );
  }, [variant]);

  return (
    <SidebarVariantContext value={{ variant, setVariant }}>
      {children}
    </SidebarVariantContext>
  );
}
```

### Arquivo 3 · `src/hooks/useX.ts` (consumer)

Hook que consome o context. Padronizado em `src/hooks/`, não em `src/contexts/`.

```ts
import { useContext } from 'react';
import { SidebarVariantContext } from '../contexts/SidebarVariantContext';

export function useSidebarVariant() {
  return useContext(SidebarVariantContext);
}
```

## Como NÃO fazer

```tsx
// ❌ MISTURA · arquivo único quebra HMR
// SidebarVariantContext.tsx
export const SidebarVariantContext = createContext(...); // não-componente
export function SidebarVariantProvider({ children }) {    // componente
  return <SidebarVariantContext.Provider>{children}</SidebarVariantContext.Provider>;
}
```

Lint vai flagar com `react-refresh/only-export-components`. **Não use `eslint-disable`** · faça o split.

## Onde registrar o Provider

Depende de quem lê o context.

**Context de app** (tema, perfil, navegação, idioma) vai em `src/main.tsx`, dentro da árvore de providers. Ordem importa quando um provider depende de outro.

**Context de módulo** · se todos os consumidores vivem dentro de um módulo, o provider vai **dentro do módulo**, não no `main.tsx`. Estado de um módulo montado no app inteiro é custo de render e de leitura pra todas as outras telas. Foi o caso dos três providers de OKR (`MetasProvider`, `MetasViewSelectionProvider`, `MetasCustomUnitsProvider`), que desceram pro `src/modules/shared/okrs/index.tsx` em 25/10/2026.

> ⚠️ **Descer um provider muda o ciclo de vida dele.** No `main.tsx` ele nunca desmonta; dentro do módulo ele monta e desmonta com a rota, e **todo estado em memória se perde ao sair da tela**. Se o estado precisa sobreviver a isso (protótipo com dados criados pelo usuário, por exemplo), guarde um espelho num objeto de escopo de módulo e semeie os `useState` a partir dele · ver o `sessionState` em `src/contexts/MetasProvider.tsx`. Provider que só persiste em `localStorage` não precisa de nada (`MetasViewSelectionProvider` e `MetasCustomUnitsProvider` já se viram sozinhos).
>
> O espelho vai num `useEffect`, não no corpo do render · escrever em objeto de módulo durante o render é impuro e a regra `react-hooks/immutability` acusa. E não embrulhe o par `useState`/setter num hook próprio: o `react-hooks/exhaustive-deps` deixa de reconhecer o setter como estável e acusa deps faltando em todo `useCallback` do arquivo.

```tsx
// src/main.tsx
<ThemeProvider>
  <FontFamilyProvider>
    <ProfileProvider>
      <LinkedAccountsProvider>
        <DevModeProvider>
          <NavigationProvider>          {/* depende de Profile */}
            <SidebarVariantProvider>
              <TopMenuCustomProvider>
                <NewsPopProvider>
                  <App />
                </NewsPopProvider>
              </TopMenuCustomProvider>
            </SidebarVariantProvider>
          </NavigationProvider>
        </DevModeProvider>
      </LinkedAccountsProvider>
    </ProfileProvider>
  </FontFamilyProvider>
</ThemeProvider>
```

Regra · provider que **lê** outro context vai por dentro. Ex · `NavigationProvider` lê `ProfileContext` (reseta módulo ativo quando profile muda) · então fica dentro de `ProfileProvider`.

## Effects dentro de Provider

Provider quase sempre tem `useEffect` pra sincronizar `localStorage`, CSS vars, ou DOM attribute. **Aplicar [`react-hooks.md`](react-hooks.md)** · derivar quando possível, justificar disable quando bypass é necessário, sempre cleanup em listeners.

## Checklist antes de mergear context novo

- [ ] Dois arquivos · `XContext.ts` (sem JSX) e `XProvider.tsx` (só componente).
- [ ] Hook consumer em `src/hooks/useX.ts`.
- [ ] Provider registrado na ordem correta de dependências · em `src/main.tsx` se for context de app, dentro do módulo se todos os consumidores forem de lá.
- [ ] `npm run dev` · editar o Provider, salvar, e confirmar que state preserva (HMR funcional).
- [ ] `npm run lint` · sem warning de `react-refresh/only-export-components`.
- [ ] `npm run build` · TS estrito passa.
