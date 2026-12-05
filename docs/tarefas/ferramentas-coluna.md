---
objetivo: No PC, as quatro ferramentas do pé da barra lateral (Instantâneo, Animado, Efeitos e Música) ficam sempre uma por linha, em qualquer largura da barra, no lugar da fileira que quebra linha conforme o espaço.
escopo: ["prototype/styles/**", "docs/visual/menus.md", "docs/tarefas/ferramentas-coluna.md"]
fora: ["prototype/*.ts", "prototype/roleta/**", "prototype/jornada/**", "prototype/lab/**", "src/**", "tests/**", "scripts/**", "public/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "gate.home, roleta.lobby e roleta.map de 1024 a 1920 px com as quatro ferramentas uma por linha, alinhadas entre si, com ícone e nome", "alvos de toque de pelo menos 44 px e o estado ligado ou desligado de cada uma como hoje", "celular sem mudança (faixa do alto só com ícones)", "ids, data-* e classes do TS sem mudança"]
agente: codex
superficie: ["menus"]
aprovado: 2026-12-05
---

# Ferramentas da barra lateral uma por linha (arte)

## Pedido
O usuário notou que, numa barra mais larga, Efeitos e Música ficam lado a lado e Instantâneo e Animado sozinhos, e no UI Lab as quatro ficam uma embaixo da outra. Escolha dele: "uma por linha".

## Contexto
Hoje `.side-nav .side-tools` (`prototype/styles/shinobi/base.css:308`) é um flex com quebra de linha centralizado, e `.tool-group` vira `display: contents`; quantas cabem por linha depende da largura da barra.

## Briefing visual
- No PC (a partir de 1024 px), as quatro ferramentas numa coluna, uma por linha, na mesma ordem de hoje, com o ícone e o nome alinhados à esquerda entre si (a coluna pode ficar centrada na barra).
- O mesmo espaçamento entre as quatro; o filete de cima da área continua.
- O celular não muda.

Não mudam: ids, `data-*` e classes que o TS consulta (`.side-tools`, `.tool-group`, `.tool-label`).

## Fora do escopo
- O selo do perfil, a navegação da barra e a faixa do alto no celular.

## Achados
