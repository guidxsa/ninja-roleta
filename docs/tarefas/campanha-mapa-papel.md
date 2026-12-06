---
objetivo: A carta do mapa da Campanha troca o papel cinza-frio pelo papel do jogo (--shinobi-paper), as escolhas douradas ficam mais fortes para saltar do creme e o cabeçalho do estágio na mesa vira chumbo escuro, como a coluna da Ficha. A carta fica o único papel da tela.
escopo: ["prototype/styles/jornada-run.css", "prototype/styles/shinobi/mapa-arvore.css", "docs/visual/run-campanha.md", "docs/registro.md", "docs/tarefas/campanha-mapa-papel.md", "changelog.d/campanha-mapa-papel.md"]
fora: ["src/**", "prototype/jornada/**", "prototype/roleta/**", "prototype/art.ts", "public/img/**"]
pronto: ["npm run check verde", "carta e nota da legenda no papel do jogo (--shinobi-paper, a textura papel-continuo), com manchas de tinta em sépia discretas; nenhuma cor solta nova para o papel", "escolhas abertas: dourado mais forte ou anel mais grosso, que se destacam do creme à primeira vista a 390 e a 1280 px", "contraste AA (4,5:1) na tinta dos ícones, no ? do desconhecido, nos números de rota, no nome do chefe e na legenda; os nós apagados (à frente e mortos) com pelo menos 3:1, para não parecerem ativos, pela conta do scratchpad contrast.cjs", "cabeçalho do estágio na mesa (.jtable .jstage-title) em chumbo escuro com filete dourado, como a coluna da Ficha: nome do estágio em --text, 'Estágio 1/3' e 'Escolha o próximo destino' em dourado, o Aventureiro e o Abandonar legíveis, sem pergaminho, serra nem sombra de papel", "o cabeçalho das outras telas da Jornada (luta, Trilha da História) não muda", "fotos de jornada.map e jornada.map:mid a 360, 390, 1280 e 1920 px e de jornada.trail a 1280"]
agente: codex
superficie: ["run-campanha"]
aprovado: 2026-12-06
---

# Mapa da Campanha: papel do jogo, escolhas mais fortes e cabeçalho em chumbo

## Pedido
O usuário viu a Carta de Campo no staging (PR #230) e pediu duas coisas. A primeira foi um comparativo com "um papel normal que estava dentro da paleta do jogo". A segunda foi o cabeçalho de cima "no mesmo padrão chumbo escuro". O Claude fez a prévia das duas versões, cinza-frio e papel do jogo, ambas com o cabeçalho em chumbo, e recomendou o papel do jogo pelos números abaixo. O usuário respondeu: "siga com o papel do jogo e peça esses ajustes" (06/12/2026).

| Critério | Cinza-frio (`#a6a7b2`) | Papel do jogo (`--shinobi-paper`) |
|---|---|---|
| Paleta | Cor solta | Token do projeto |
| Contraste da tinta | 6,4:1 | 10,4:1 |
| Nós apagados | 3,4:1 | 5,5:1 |
| Escolhas douradas | Saltam do cinza | Ficam perto do creme e pedem reforço |

## Contexto
- O CSS da carta está em `prototype/styles/jornada-run.css`. Hoje `--map-art` é `#a6a7b2`, há `--chart-*` em `.jtable-main` e o fundo da `.jmap` é feito de manchas radiais sobre `--map-art`.
- **Prévia do Claude**, só como referência; refine o que for preciso:
  - carta: `.jtable-main { --map-art: #e9d3ad; --chart-stain: #8a6a3c; --chart-seal: #f3e4c6 }`;
  - fundo da carta: as manchas sobre `var(--shinobi-paper)`;
  - legenda: `.jtable-legend { background: var(--shinobi-paper) }`;
  - cabeçalho: `.jtable .jstage-title` com `background: var(--chumbo-fundo); border: 1px solid var(--filete)`, sem os `::before` e `::after` de papel, o título em `--text` e os rótulos em `--gold-2`.
- O cabeçalho `.jstage-title` vem do estilo comum da Jornada, em papel. A mudança vale **só dentro da mesa** (`.jtable`), para não mexer na luta nem na Trilha.

## Plano
1. O papel do jogo na carta e na nota da legenda, com manchas sépia discretas. As tintas `--chart-*` ficam ajustadas ao creme.
2. As escolhas douradas reforçadas, com mais saturação, anel mais grosso ou contorno duplo, sem brilho, mantendo a sombra dura.
3. O cabeçalho em chumbo na mesa, no celular e no PC.
4. Contraste, a seção "Carta do mapa" e o Resumo de `run-campanha.md`, o fragmento e as fotos.

## Briefing visual (para o Codex)
- **Arquivos**: `prototype/styles/jornada-run.css` e, se alguma regra antiga do cabeçalho brigar, `prototype/styles/shinobi/mapa-arvore.css`. Só CSS: a marcação não muda.
- **Cenários**: `jornada.map`, `jornada.map:mid` e `jornada.trail`. Nesta, o cabeçalho continua como está.
- **Contrato que não muda**: todas as classes, ids e `data-*`, entre eles `.jstage-title`, `.jstage-name`, `.jstage-meta`, `.jgiveup`, `data-abandon`, `.jnode-map` e os estados, `.route-number`, `.jmap-hero`, `.jtable-legend`, `.jlegend-chips` e `.map-destination`.
- **Regras**: tokens, cantos retos, sem brilho e sem rolagem horizontal a 360 px.

## Fora do escopo
- A marcação do mapa, o gerador e as regras.
- O cabeçalho das outras telas.
- A Ficha e o baú.

## Decisões para o usuário
- Nenhuma: o tom e o cabeçalho já foram escolhidos pelo usuário.

## Achados
