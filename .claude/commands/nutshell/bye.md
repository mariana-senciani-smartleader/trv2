---
description: Encerra o Nutshell · roda script shell, só aciona Claude se falhar
---

> 💡 **Quando usar este slash command vs `npm run nutshell:bye`**:
> - **Rotina diária** · use `npm run nutshell:bye` direto no terminal · zero token.
> - **Recovery** (porta ficou travada e nem `kill -9` resolveu) · use `/nutshell:bye` aqui pro Claude diagnosticar.

---

## Modo de operação

1. **Rode o script primeiro**: `bash scripts/dev-bye.sh` em foreground.
2. **Se exit code = 0**: tudo encerrado, reporta o output ao usuário e encerra.
3. **Se exit code != 0**: porta ficou travada · aciona recovery.

## Recovery (só em caso de erro)

Quando o script sair com erro:

1. Identifique qual porta ficou travada (5173 ou 6006).
2. Investigue: `lsof -ti:<porta>`, `ps aux | grep <pid>`, `pgrep -f vite|showcase`.
3. Mate processos órfãos · pode precisar `sudo` se for processo de outro user, ou reiniciar terminal.
4. Reporte em 1-2 linhas o que travou e como resolveu.

Sem em dash · use `·`, `:`, `,` ou `.` (invariante do CLAUDE.md).
