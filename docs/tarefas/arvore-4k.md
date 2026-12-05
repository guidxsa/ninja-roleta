---
objetivo: A tela da árvore em raízes do Comum ocupa bem monitores grandes (2K e 4K), com o mapa, a coluna da esquerda e a ficha crescendo com a tela, sem o espaço vazio de hoje nas laterais e embaixo. O 1080p, que o usuário aprovou, não muda.
escopo: ["prototype/styles/**", "prototype/lab/**", "docs/visual/componentes/arvore-talentos.md", "docs/tarefas/arvore-4k.md", "changelog.d/arvore-4k.md"]
fora: ["src/**", "prototype/jornada/**", "prototype/roleta/**", "tests/**", "public/img/**"]
pronto: ["npm run check verde", "fotos do UI Lab (jornada.talents:raizes-inicio, :raizes e :raizes-centro) em 1920×1080, 2560×1440 e 3840×2160, com e sem ficha aberta, e em 1440×900 e 390×844 para conferir que não mudou nada", "a 2560×1440 e a 3840×2160, a tela ocupa a largura útil, e o mapa, os selos, os textos e os alvos crescem na proporção da tela", "o mapa continua com tamanho fixo ao abrir e fechar a ficha, em todas as faixas", "a 1920×1080 e abaixo, pixel a pixel igual ao de hoje", "classes, ids e data-* do TS sem mudança"]
agente: codex
superficie: ["componentes/arvore-talentos"]
aprovado: 2026-12-05
---

# Árvore em raízes em monitor grande

## Pedido
O usuário testou a árvore nova no staging: "pra 1080p parece ter ficado ótimo, pra 4k nem tanto". Na foto dele, em 4K, a tela fica numa coluna estreita no meio (o `.jt-body` vai até 1440 px), o mapa e a coluna da esquerda ficam pequenos e sobra muito espaço vazio dos lados e embaixo.

## Causa
- Na faixa "Monitor grande" de `docs/visual.md` (largura ≥ 2200 px e altura ≥ 1200 px), a casca vai até 3600 px e a `--ui-unit` cresce até 1,8×. Mas `tokens.css` só liga isso em `:root:not(:has(.jcampaigns, .jpath))`. A árvore abre por cima da run da Campanha (`.jpath`), então ali a unidade fica em 1 px.
- A tela tem medidas fixas em px: `max-width: 1440px` no `.jt-rooted .jt-body`, a coluna de 246 px, a altura do mapa, os selos, os nós de 40–44 px e as fontes.

## Briefing visual
- **Arquivos**: `prototype/styles/jornada-tree.css` (bloco "Árvore em raízes") e, se fizer sentido, `prototype/styles/wide-desktop.css` ou `shinobi/jornada-modos.css`, que já têm regras da faixa grande para as telas da Campanha.
- **O que fazer**: uma composição da faixa grande (`(min-width: 2200px) and (min-height: 1200px)`) para a árvore em raízes. A tela ocupa a largura útil; a coluna, as fontes, os selos, os nós, os ícones e os espaços crescem com uma unidade local da tela (a regra das outras telas da Campanha nessa faixa, ou uma `--ui-unit` própria no `.jt-rooted`). O mapa cresce pela altura disponível. O TS mede o `.jt-plot` e redesenha o círculo, então basta o quadro crescer.
- **Manter**: o mapa de tamanho fixo ao abrir e fechar a ficha (a faixa reservada embaixo); a 1920×1080 e abaixo, nada muda.
- **Não mudar**: o TS. As classes e os `data-*` listados no contrato visual da árvore (seção "Peças que são contrato com o código").
- **Cenários**: `jornada.talents:raizes-inicio`, `:raizes`, `:raizes-centro`, com a ficha aberta (clique num selo) e fechada.

## Fora do escopo
- As outras telas da Campanha.
- A árvore em abas das outras classes.
- O celular.
