---
description: Desperta o Nutshell · roda script shell, só aciona Claude se falhar (DEV-ONLY)
---

> 💡 **Dica de economia**: pra rotina diária, use `npm run wake` direto no terminal · roda **sem token** do Claude.
> Esse slash command só faz sentido em **recovery** quando o script falha e você precisa de diagnóstico.

> ⚠️ **Escopo: desenvolvimento local apenas.** Nunca rode em servidor de produção, staging, CI/CD ou container que sirva tráfego real.

---

## Modo de operação

1. **Rode o script primeiro**: `bash scripts/dev-wake.sh` em foreground.
2. **Se exit code = 0**: tudo subiu, reporta o output do script ao usuário em texto curto e encerra.
3. **Se exit code != 0**: aciona o modo recovery abaixo.

### Exit codes do script

- `0` · ok, tudo subiu
- `10` · ambiente não-dev detectado (NODE_ENV=production ou CI=true) · NÃO recover, só reporta
- `11` · `.npmrc` faltando · sugerir `npm run setup` (não roda direto pq abre browser)
- `12` · `npm install` falhou · provavelmente token expirado, sugerir `npm run setup` de novo
- `13` · Nutshell não subiu em 30s · ler `/tmp/nutshell-dev.log` e diagnosticar
- `14` · sml-ui deps falharam · ler stderr e diagnosticar
- outro · imprevisto, ler logs e diagnosticar

## Recovery (só em caso de erro)

Quando o script sair com erro, faça:

1. Leia o último log relevante (`/tmp/nutshell-dev.log` ou `/tmp/showcase-dev.log`).
2. Identifique a causa raiz (cite a linha do log).
3. Aplique fix · rerun do script ou intervenção manual mínima.
4. Reporte em 2-3 linhas curtas.

Sem em dash · use `·`, `:`, `,` ou `.` (invariante do CLAUDE.md).
