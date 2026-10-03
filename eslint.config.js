import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', '.yalc/**']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  /* Consistência de fonte · style object inline (`fontFamily: '...'`) deve usar
   * o token do DS, senão o trecho ignora a fonte escolhida pelo usuário. Exclui
   * token/`inherit` e os IDs de opção. CSS + JSX attrs ficam no guardrail
   * scripts/check-fonts.mjs (ESLint só vê style objects em TS/TSX). Os arquivos
   * react-pdf (Receipt/SampleContract) são exceção autorizada · ver typography.md. */
  {
    files: ['**/*.{ts,tsx}'],
    ignores: [
      'src/modules/admin/smartapps/panels/Receipt.tsx',
      'src/modules/shared/onboarding/signature/SampleContractDoc.tsx',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "Property[key.name='fontFamily'][value.type='Literal'][value.value!=/var\\(--sl-font-family|^(?:inter|nunito-sans|matter|inherit)$/]",
          message:
            'Fonte hardcoded: use var(--sl-font-family-body)/-display (segue a fonte do usuário). Exceção legítima? registre em .nutshell/design-system/typography.md + ALLOWLIST de scripts/check-fonts.mjs.',
        },
      ],
    },
  },
])
