---
objetivo: Acabamento visual da Ficha da equipe e do baú da relíquia na run da Campanha, no mesmo chumbo com filete dourado da mesa e da legenda. A Ficha fica menos densa e com hierarquia clara, e o baú, as medalhas e a placa ficam com o acabamento do Arcade. A estrutura, os dados e o comportamento não mudam.
escopo: ["prototype/styles/jornada-run.css", "prototype/styles/jornada.css", "prototype/styles/shinobi/**", "prototype/art.ts", "docs/visual/run-campanha.md", "docs/registro.md", "docs/decisoes.md", "docs/tarefas/campanha-ficha-bau.md", "changelog.d/campanha-ficha-bau.md"]
fora: ["src/**", "prototype/jornada/**", "prototype/roleta/**", "prototype/pager.ts", "public/img/**", "tests/**"]
pronto: ["npm run check verde", "Ficha fixa da mesa (jornada.map:mid) e em janela (meta.sheet.jornada, :talents e :bag): chumbo com filete dourado como a legenda; hierarquia clara entre alto fixo, abas e páginas; respiro sem perder o que cabe na coluna do PC a 1280 × 800", "contraste AA (4,5:1; 3:1 em texto grande) em todo texto da Ficha e do baú", "baú (jornada.treasure, jornada.treasure:open e jornada.relic-reveal): baú, medalhões e placa com o acabamento do baú do Arcade; o medalhão marcado se distingue sem brilho (anel e sombra dura)", "Instantâneo e menos movimento continuam valendo no baú", "as peças que são contrato com o código (seção Resumo de docs/visual/run-campanha.md) não mudam: classes, ids e data-*", "a carta do mapa, a legenda, o cabeçalho e a barra de ações não mudam", "seção Ficha da equipe e Baú da relíquia de docs/visual/run-campanha.md atualizadas", "fotos dos cenários acima a 360, 390, 1280 e 1920 px, no grafite e com menos movimento (skill revisar-visual)"]
agente: codex
superficie: ["run-campanha"]
aprovado: 2026-12-06
---

# Acabamento da Ficha da equipe e do baú da relíquia

## Pedido
O piloto da Campanha (tarefa `campanha-piloto`) e a coluna da mesa (tarefa `campanha-coluna`, 05/12/2026) deixaram a Ficha e o baú com a estrutura certa e o CSS mínimo. O acabamento ficou "para uma tarefa do Codex depois" nos dois contratos e nos do mapa (`campanha-mapa-carta`, `-papel`, `-trilhas`, `-legenda-chumbo` e `-espaco`). Na revisão da coluna, o usuário achou a barra lateral "sobrecarregada" e os textos "difíceis de ler", e as cores foram corrigidas na tarefa `campanha-coluna`. Falta a densidade e o desenho.

## Contexto
- A mesa já está aprovada pelo usuário (06/12/2026): carta no papel do jogo, cabeçalho em chumbo, legenda em chumbo com filete dourado e trilhas em 7 colunas. É a referência de material para a Ficha.
- A Ficha está em `prototype/jornada/teamSheet.ts`, com as páginas do `prototype/pager.ts`, comum ao Arcade. O baú está em `prototype/jornada/relicChest.ts` e segue o baú do Arcade ([run-arcade.md](../visual/run-arcade.md#demais-paradas-do-arcade)).
- O contrato visual é `docs/visual/run-campanha.md`: seções Resumo (peças que são contrato), Ficha da equipe e Baú da relíquia.

## Plano
1. Ficha: material de chumbo com filete, hierarquia (alto fixo, abas, páginas), tamanhos e respiro, na mesa e na janela.
2. Baú: baú, medalhões, placa e selo de evolução no acabamento do Arcade, com o medalhão marcado em anel e sombra dura.
3. Contraste AA, contrato visual, fragmento e fotos.

## Briefing visual (para o Codex)
- **Arquivos**: só CSS (`jornada-run.css`, `jornada.css` e, se uma regra antiga brigar, `shinobi/`) e, se faltar ícone, `ICONS` em `prototype/art.ts`. A marcação não muda.
- **Cenários do UI Lab**: `jornada.map:mid` (Ficha fixa), `meta.sheet.jornada`, `meta.sheet.jornada:talents`, `meta.sheet.jornada:bag`, `jornada.treasure`, `jornada.treasure:open` e `jornada.relic-reveal`.
- **Contrato que não muda**: `.jteam-sheet` (`data-tab-open`), `.jsheet-tab` com `data-tab`, `.jteam-member`, `.rpages.jteam-pages` com `data-page-tab`, `data-page-panel` e `data-page-turn`, `data-open="talents"` e `data-open="moveset"`, `.sheet-wrap.jteam-window` com `data-close`; `.jchest` (`data-stage`, `.is-open`), `.jchest-art`, `data-choice="open"`, `.jchest-medal` (`data-relic`, `.on`, `aria-pressed`), `.jchest-plate`, `.jchest-evo` e `data-choice="take"`.
- **Regras**: tokens, cantos retos com chanfro em `::before`/`::after`, sem brilho, sem emoji, sem rolagem horizontal a 360 px; botões simples, detalhes na dica.

## Fora do escopo
- A carta do mapa, a legenda, o cabeçalho e a barra de ações, já aprovados.
- A loja, o moveset, as paradas, a revelação da classe e o fim da run (o "Em conversão" de `run-campanha.md`), cada um numa tarefa própria.
- Regras, dados e a marcação das telas.

## Decisões para o usuário
- Nenhuma por enquanto: o material segue o que o usuário já aprovou na mesa.

## Achados
