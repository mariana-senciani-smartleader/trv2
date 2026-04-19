---
title: Smart Connector · panels pós contratação
updated: 2026-04-18
author: allan
tags: [modules, smart-connector, api, smartapps]
related: [../patterns/smartapp-product-pages.md, ../patterns/modal.md, ../patterns/charts.md, ../patterns/segmented-control.md]
---

# Smart Connector · panels pós contratação

Arquitetura pós-contratação do produto Smart Connector API. Todos os arquivos em `src/modules/admin/smartapps/panels/`.

## Estrutura

- `ApiPanel.tsx` · Base URL + Auth (`CopyableField`) + lista de endpoints com legenda de status (Operacional/Instabilidade/Indisponível)
- `UsagePanel.tsx` · KPIs (chamadas/erros/limite), alert banner de threshold, 2 charts (histórico + por endpoint)
- `BillingPanel.tsx` · summary strip (**Próximo vencimento**/Em aberto/Lançamentos, nunca expor "Total pago" ao cliente), extrato com search + detail modal
- `CapContractModal.tsx` · contratação de pacote CAP (select → success step com auto-dismiss)
- `EndpointDetailModal.tsx` · modal de doc técnica interativa
- `BillingEntryDetailModal.tsx` · detalhe de um lançamento do extrato
- `Receipt.tsx` + `receiptGenerator.tsx` · geração PDF do recibo via `@react-pdf/renderer`
- `charts/AreaChart.tsx`, `charts/BarChart.tsx` · SVG puros, sem deps

## EndpointDetailModal · interativo

Modal 720px com inputs de query params que live-update 6 code snippets em abas segmented-control (ver [../patterns/segmented-control.md](../patterns/segmented-control.md)):

- **cURL** (bash)
- **JavaScript** (fetch + URLSearchParams)
- **React** (custom hook com useEffect/useState)
- **Vue** (Composition API + axios)
- **Node** (axios)
- **Python** (requests)

### Comportamento

- URL preview no topo atualiza em tempo real conforme o dev edita os inputs
- Tipos preservados: números sem aspas, booleans como `True`/`False` em Python, `true`/`false` em JS, aspas em strings
- Body params (POST): tabela de referência + `buildSampleBody` monta JSON agrupando `users[].field` pelo array root
- Reset de state via **`key={endpoint?.id}` prop** (remount) em vez de `setState-in-effect` (pattern idiomático React)
- Scroll fade indicator pattern aplicado no body (ver [../patterns/modal.md](../patterns/modal.md))
- Status legend inline no header do card "Endpoints disponíveis" (dot colorido + label)

## Mock data flow

`data.ts` exporta `SMART_APPS`. Cada endpoint tem `docs?: EndpointDocs` opcional:

- `summary`
- `queryParams[]`
- `requestBody[]`
- `responseExample` (JSON string)
- `rateLimit`
- `statusCodes[]`
- `notes` (banner warning pra endpoints degraded)

Mocks realistas prontos pros 8 endpoints do Smart Connector. O usuário substitui por doc real quando disponível. A estrutura da UI é dinâmica, não muda.
