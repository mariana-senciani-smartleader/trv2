---
description: Encerra o Nutshell · derruba o dev server e se despede
---

Você está encerrando a sessão de desenvolvimento no **Smartleader Nutshell**. Faça o seguinte:

## 1. Derrubar o dev server do Nutshell (porta 5173)

Identifique o processo do Vite e encerre. Tente nesta ordem:

1. `lsof -ti:5173` (porta padrão do Vite) · se retornar PID, mate com `kill <pid>`.
2. Se não houver nada na 5173, rode `pgrep -f "vite"` e mate os PIDs retornados.
3. Confirme que parou rodando `lsof -ti:5173` de novo (sem output = ok).

Se não havia servidor rodando, apenas reporte "Nutshell · nenhum dev server ativo" e siga.

## 2. Derrubar o Component Showcase do sml-ui (porta 6006)

Identifique o processo do Showcase (Vite dev server do `apps/showcase`) e encerre:

1. `lsof -ti:6006` · se retornar PID, mate com `kill <pid>`.
2. Se não retornar nada, rode `pgrep -f "showcase|@smartleader/showcase"` e mate os PIDs retornados.
3. Confirme com `lsof -ti:6006` (sem output = ok).

Se não havia Showcase rodando, apenas reporte "sml-ui · nenhum Showcase ativo" e siga.

## 3. Despedida personalizada

Escreva uma mensagem curta de encerramento, em português, contendo:

- **Um elogio específico** sobre o trabalho feito na sessão (referencie o que de fato foi tocado · commits, componentes, decisões · não um elogio genérico).
- **Uma frase de bom descanso** variando o tom (pode ser "bom descanso", "até a próxima", "boa noite", "vai curtir a vida", etc · escolha conforme o horário e o clima da sessão).

Varie o texto a cada encerramento · nunca repita a mesma frase duas vezes seguidas. Sem em dash · use `·`, `:`, `,` ou `.` (invariante do CLAUDE.md).

Formato sugerido (não rígido):

```
✓ Nutshell encerrado · porta 5173 livre
✓ Showcase encerrado · porta 6006 livre

<elogio específico sobre o trabalho da sessão>

<frase de despedida>
```
