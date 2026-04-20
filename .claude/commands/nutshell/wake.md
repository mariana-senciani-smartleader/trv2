---
description: Desperta o Nutshell · atualiza Claude, instala deps, sobe o dev server (DEV-ONLY)
---

> ⚠️ **Escopo: desenvolvimento local apenas.** Este comando serve exclusivamente para subir o ambiente de dev na máquina do desenvolvedor. Nunca execute em servidor de produção, staging, CI/CD, container de build ou qualquer host que rode `npm run build` / `npm run preview` para servir tráfego real. O `npm run dev` (Vite) é um servidor de desenvolvimento e não deve ser exposto publicamente.

**Antes de continuar, verifique:**

- Diretório atual é o repositório local do Nutshell (não um deploy remoto).
- Usuário está em máquina pessoal / dev container, não em produção.

Se detectar qualquer sinal de ambiente não-dev (ex.: variável `NODE_ENV=production`, hostname de servidor, execução dentro de pipeline CI), **aborte** e avise o usuário.

---

Você está iniciando uma sessão de desenvolvimento no projeto **Smartleader Nutshell**. Execute os passos na ordem, reportando o resultado de cada um em uma linha curta.

## 1. Atualizar o Claude Code

Rode `claude update` via Bash para garantir que a CLI está na última versão. Se já estiver atualizado, siga em frente sem alarde. Se houver atualização, reporte a nova versão.

## 2. Instalar dependências

Rode `npm install` na raiz do projeto. Isso cobre tanto **first setup** (clone novo) quanto sessões subsequentes (lockfile atualizado). Não pule este passo mesmo que `node_modules` exista · o install é idempotente.

## 3. Subir o servidor de dev

Rode `npm run dev` **em background** (use `run_in_background: true` no Bash). Aguarde a URL local aparecer e reporte para o usuário.

## 4. Saudação final

Ao terminar, mostre um resumo enxuto em 3 linhas:

- `Claude: <versão · atualizado/já estava ok>`
- `Deps: <instaladas/ok>`
- `Dev: <URL local>`

Encerre com uma saudação curta de boas-vindas à sessão. Sem em dash · use `·`, `:`, `,` ou `.` (invariante do CLAUDE.md).
