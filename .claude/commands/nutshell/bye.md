---
description: Encerra o Nutshell · derruba o dev server e se despede
---

Você está encerrando a sessão de desenvolvimento no **Smartleader Nutshell**. Faça o seguinte:

## 1. Derrubar o dev server

Identifique o processo do Vite e encerre. Tente nesta ordem:

1. `lsof -ti:5173` (porta padrão do Vite) · se retornar PID, mate com `kill <pid>`.
2. Se não houver nada na 5173, rode `pgrep -f "vite"` e mate os PIDs retornados.
3. Confirme que parou rodando `lsof -ti:5173` de novo (sem output = ok).

Se não havia servidor rodando, apenas reporte "nenhum dev server ativo" e siga.

## 2. Despedida personalizada

Escreva uma mensagem curta de encerramento, em português, contendo:

- **Um elogio específico** sobre o trabalho feito na sessão (referencie o que de fato foi tocado · commits, componentes, decisões · não um elogio genérico).
- **Uma frase de bom descanso** variando o tom (pode ser "bom descanso", "até a próxima", "boa noite", "vai curtir a vida", etc · escolha conforme o horário e o clima da sessão).

Varie o texto a cada encerramento · nunca repita a mesma frase duas vezes seguidas. Sem em dash · use `·`, `:`, `,` ou `.` (invariante do CLAUDE.md).

Formato sugerido (não rígido):

```
✓ Dev server encerrado

<elogio específico sobre o trabalho da sessão>

<frase de despedida>
```
