---
title: Terminology · vocabulário consistente
updated: 2026-04-18
author: claude
tags: [product, terminology, glossary]
related: [tone-of-voice.md]
---

# Terminology

Glossário vivo de termos do produto e da iniciativa. Mantido conforme vocabulário consolidar.

## Iniciativa e base técnica

- **Nutshell** · iniciativa que transforma o que o designer toca no Figma em código production-ready
- **Shell** · base compartilhada (TopMenu + SideMenu + SubHeader + ContentContainer) que hospeda todos os módulos
- **Whiteboard Creation** · nome visível do dev mode (identidade verde)

## Perfis

- **Admin** · perfil com acesso a todos os 10 módulos + Smartapps
- **Líder** · perfil com 9 módulos (sem Smartapps)
- **Colaborador** · perfil com 4 módulos (Início, Metas, Feedback, Treinamento)

## Conceitos do produto

- **SIA** · assistente (search bar no TopMenu diz "Pergunte a SIA")
- **Smartapps** · família de apps de produto (Smart Connector, Pesquisas, Jornada, Marketplace, SIA, R&S). Aparece como footer do SideMenu, só pra Admin.
- **R&S** · Recrutamento & Seleção. SmartApp de recrutamento ponta a ponta. Ver [../modules/rs.md](../modules/rs.md). "Onda/Wave" é termo interno de planejamento, nunca aparece na tela (régua = "Disponível agora" vs "Em breve").
- **Tipos de Pesquisa** · 7 tipos canônicos. Ver [pesquisas-types.md](pesquisas-types.md).
- **Distribuição externa** · modo de envio de pesquisa, não tipo.
- **Academia** · unidade de conteúdo da Universidade Corporativa (ex: Academia de Liderança). Gerenciada no Studio admin (aba Academias). Em código: `Academy`/`AcademyDraft`, nunca `Academia`. Ver [../modules/universidade.md](../modules/universidade.md).
- **Segmentação de público** · define QUEM vê uma academia, via Smart Filter organizacional (cargos, unidades, tempo de casa, etc.). Modelo `AcademyAudience` (`mode: all | segmented`). Distinto de Acesso & Permissões (quem gerencia).

## Conceitos visuais

- **Dark mode** · sempre fixo, nunca customizável por cliente
- **Light mode** · terá customização futura (cores do TopMenu)
- **Dev-green** · #0dbc79, cor exclusiva do dev mode. Nunca usar em elementos cliente.

## Placeholder · ampliar conforme novos termos aparecem

Adicionar ao glossário sempre que:
- Um termo novo for introduzido no produto
- Ambiguidade surgir (ex: "módulo" vs "Smartapp")
- Decisão de naming for tomada
