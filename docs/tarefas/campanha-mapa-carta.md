---
objetivo: A carta do mapa da Campanha segue a Carta de Campo do estudo, com um fundo novo no lugar da paisagem pintada e uma legenda presa na carta. A carta fica presa nos cantos sobre a mesa de chumbo, as 13 linhas cabem de uma vez, os nós são selos em losango, a rota é vermelha e as escolhas abertas são douradas.
escopo: ["prototype/jornada/mapTable.ts", "prototype/styles/jornada-run.css", "prototype/styles/shinobi/mapa-arvore.css", "prototype/art.ts", "src/data/strings/jornada.ts", "tests/campanhaPiloto.test.ts", "docs/visual/run-campanha.md", "docs/registro.md", "docs/decisoes.md", "docs/tarefas/campanha-mapa-carta.md", "changelog.d/campanha-mapa-carta.md"]
fora: ["src/core/**", "src/data/jornada/**", "src/data/balance.ts", "src/state/**", "prototype/roleta/**", "prototype/jornada/index.ts", "prototype/jornada/teamSheet.ts", "prototype/jornada/relicChest.ts", "public/img/**"]
pronto: ["npm run check verde", "PC: a carta presa nos cantos sobre a mesa de chumbo, com as 13 linhas de uma vez e sem rolar a 1280 e a 1920 px; celular: a carta inteira na largura, sem rolagem horizontal a 360 px", "sem a paisagem pintada atrás dos nós: o fundo é papel liso, de tom médio e frio, com manchas suaves de tinta e um carimbo pequeno do estágio, e as trilhas e os selos se destacam mais que o papel", "nós em selos de losango com o ícone do ICONS; rota feita em vermelho com check; escolhas abertas em dourado com o número de rota quando dois têm o mesmo tipo; à frente e morto apagados", "chefe no topo com o retrato no selo e o nome", "legenda: no PC, uma nota presa na borda da carta, com o título Legenda e um ícone com o nome por linha, para cada tipo de nó do mapa; no celular, a mesma legenda em duas colunas logo abaixo dos destinos, sempre visível", "contraste AA no ? do desconhecido, nos nomes, nos números de rota e na legenda, pela conta do scratchpad contrast.cjs", "data-node, aria-label, aria-disabled, as dicas (tip) e a classe .jmap-hero continuam; o clique no nó e no destino segue escolhendo a parada", "a Trilha da História (jornada.trail) não quebra", "fotos de jornada.map, jornada.map:mid e jornada.trail:late a 360, 390, 1280 e 1920 px"]
agente: codex
superficie: ["run-campanha"]
aprovado: 2026-12-05
---

# Mapa da Campanha: Carta de Campo com fundo novo e legenda

## Pedido
O usuário reprovou o mapa do piloto ("o mapa está muito feio", 05/12/2026). O Codex fez um estudo com quatro modelos: Carta de Campo, Chumbo Gravado, Rolo de Marcha e Rolo de Sumi, este a partir da referência do usuário. O usuário escolheu:
- "Pode seguir com o Carta de Campo, mas altere esse fundo, está muito feio." O fundo de que ele fala é a paisagem pintada atrás dos nós.
- "Precisa de uma legenda também, assim como já havia antes." A referência que ele mostrou é uma nota de papel presa na borda do mapa, com o título "Legenda" e um ícone com o nome em cada linha (Desconhecido, Mercador, Tesouro, Descanso, Inimigo, Elite).

## Contexto
- A maquete da Carta de Campo está na seção `carta` do `estudo.html` do Codex, no scratchpad do Claude. Fica dela:
  - a carta presa nos cantos com moldura;
  - as 13 linhas de uma vez;
  - os nós em selos de losango;
  - a rota vermelha com check e as escolhas douradas com o número;
  - o selo do chefe com o nome;
  - a rosa dos ventos.
  
  Sai a pintura `mapa-paisagem` e a cena do estágio atrás dos nós.
- Hoje o `mapCard` (`prototype/jornada/mapTable.ts`) usa `.jscene scene-*` como fundo, e a legenda é uma fila de chips miúdos (`.jlegend-chips`) ao lado dos destinos, fácil de perder.
- A estrutura da mesa fica como está: a Ficha à esquerda no PC, a barra da run no celular, o título, a carta e os destinos ([run-campanha.md](../visual/run-campanha.md#mesa-do-estrategista)).
- **Identidade sem papel claro**: a carta é papel como objeto do mundo, como no estudo. O tom sai do bege da pintura para um papel liso, médio e frio, mais perto da referência, sem chegar ao pergaminho claro.
- **É gênero, não cópia**: a legenda segue a ideia da nota presa, com os ícones do jogo (`ICONS`) e um papel nosso. Nada da arte da referência.

## Plano
1. **Fundo**: tirar a paisagem e a cena da carta. No lugar, papel liso em CSS ou SVG, de tom médio e frio, com manchas suaves de tinta, a moldura e os cantos presos do estudo, a rosa dos ventos e um carimbo pequeno com o nome ou o kanji do estágio. Nenhum arquivo de imagem novo.
2. **Carta de Campo**: selos em losango, rota, escolhas, números e o selo do chefe como na maquete. No PC, a carta ocupa a área da mesa sem rolar. No celular, ocupa a largura toda e pode crescer na altura.
3. **Legenda**:
   - no PC, uma nota presa na borda direita da carta (pode sair um pouco da moldura, como na referência), com o título "Legenda" em `--font-hand` e uma linha por tipo que existe no mapa (luta, elite, desconhecido, descanso, tesouro, loja e evento, se houver, e chefe), cada uma com o ícone do tipo na cor do nó;
   - no celular, a mesma lista em duas colunas logo abaixo dos destinos, sempre visível;
   - a dica de cada tipo continua na linha da legenda (`tip()`).
4. **Destinos**: a faixa embaixo, com os botões e o número de rota, como no estudo.
5. Contraste AA, o contrato visual (Resumo e "Carta do mapa" de `run-campanha.md`), o fragmento e as fotos.

## Briefing visual (para o Codex)
- **Arquivos**:
  - `mapCard` e `destStrip` de `prototype/jornada/mapTable.ts`, só a marcação da carta, da legenda e dos destinos;
  - `prototype/styles/jornada-run.css`, para o CSS da carta;
  - se for preciso neutralizar a pintura e as regras antigas, `prototype/styles/shinobi/mapa-arvore.css`;
  - ícone novo, se faltar, vai em `ICONS` (`prototype/art.ts`).
- **Cenários do UI Lab**: `jornada.map`, `jornada.map:mid`, `jornada.trail:late` e `jornada.trail` (a Trilha da História usa a mesma carta). Larguras de 360, 390, 1280 e 1920 px, no grafite e com menos movimento.
- **Referências**:
  - a seção `carta` do `estudo.html`, a maquete aprovada;
  - a nota de legenda da referência do usuário, descrita no Pedido.
- **Contrato que não muda**:
  - `.jtrail-map`, `.jtable-card`, `.jmap`, `.jmap-field` e `.jmap-lines`;
  - `.jnode-map`, com `data-node`, `aria-label`, `aria-disabled`, as classes de estado (`done`, `choice`, `ahead`, `dead`) e as de tipo (`k-*`);
  - `.route-number` e `.jmap-hero`;
  - `.jtable-dest`, `.map-destinations` e `.map-destination`;
  - `.jlegend-chips` e `.jlegend-chip`, que podem mudar de lugar no HTML;
  - a ordem da mesa: título, barra da run, carta e destinos.
- **Regras**:
  - cor, fonte e duração por token, e cor solta só na arte da carta;
  - cantos retos e nada de emoji;
  - o nó ativo marcado com anel e sombra dura, sem brilho;
  - nenhuma rolagem horizontal a 360 px.

## Fora do escopo
- O acabamento da Ficha e do baú, numa tarefa seguinte do Codex.
- O gerador do mapa (`src/core/jornada/`), o número de linhas e os tipos de nó.
- Arte raster nova (`public/img/**`).
- A loja, o moveset, as paradas e o fim da run.

## Decisões para o usuário
- **Tom do papel**: médio e frio, perto da referência, no lugar do bege da paisagem. Se o usuário preferir mais escuro (washi de grafite), troca-se o tom no CSS.
- **Legenda no celular**: fica em duas colunas abaixo dos destinos, sempre aberta, em vez de uma nota sobre a carta, que cobriria nós na tela estreita.

## Achados
