---
objetivo: A estrutura do piloto da run da Campanha na identidade nova. O mapa vira a Mesa do estrategista (caminho A do estudo), com a Ficha da equipe fixa à esquerda e a carta do mapa sobre a mesa. A Ficha da equipe ganha abas por membro e 3 páginas (Técnicas, Talentos, Bolsa), na Campanha e na História. A relíquia do chefe sai de um baú laqueado com três medalhões (escolher, depois Pegar), e o tesouro usa o mesmo baú. Estrutura e CSS mínimo; o acabamento é do Codex, numa branch depois do merge.
escopo: ["prototype/jornada/index.ts", "prototype/jornada/sheet.ts", "prototype/jornada/relics.ts", "prototype/jornada/fold.ts", "prototype/jornada/mapTable.ts", "prototype/jornada/teamSheet.ts", "prototype/jornada/relicChest.ts", "prototype/pager.ts", "prototype/roleta/common.ts", "prototype/roleta/screens/rewards.ts", "src/data/strings/jornada.ts", "prototype/styles/jornada.css", "prototype/styles/jornada-run.css", "prototype/styles/index.css", "prototype/lab/scenarios/jornadaRun.ts", "tests/**", "docs/visual/run-campanha.md", "docs/visual/run-historia.md", "docs/decisoes.md", "docs/registro.md", "docs/tarefas/campanha-piloto.md", "changelog.d/campanha-piloto.md"]
fora: ["src/core/**", "src/data/jornada/**", "src/data/balance.ts", "src/state/**", "prototype/jornada/rootTree*.ts", "prototype/jornada/talentTree.ts", "prototype/styles/shinobi/**", "public/img/**"]
pronto: ["npm run check verde", "teste das funções puras novas (o que a dica do nó mostra: inimigos e recompensa; as páginas da Ficha por membro; o baú com 1 ou 3 medalhões e Pegar só depois de escolher)", "mapa da Campanha (PC): Ficha da equipe fixa à esquerda (equipe, raízes com progresso, relíquias e bolsa, botões Talentos · N pontos, Moveset e Ficha); a mesa com a carta do mapa; sem a coluna da direita; título da etapa com Abandonar; faixa de destinos e legenda embaixo", "o que vem depois (chefe da etapa, caminhos abertos) passa para a dica do nó; a loja continua acessível", "mapa no celular: barra da run (retratos com anel de vida, ryō, Ficha · N), etapa, carta e destinos embaixo, sem rolagem horizontal a 360 px", "Ficha da equipe: abas de líder e apoios; topo fixo (retrato, classe e elemento, nível, vida, chakra, XP, atributos); 3 páginas com a seta de virar, setas do teclado e deslize; a mesma janela na Campanha e na História, no mapa, na trilha e no meio da luta", "relíquia do chefe: o baú abre com um toque, três medalhões em leque; tocar marca o medalhão e mostra raridade, nome e efeito numa placa; Pegar só acende depois; a evolução da relíquia inicial tem selo próprio", "tesouro: o mesmo baú com um medalhão", "o pager de páginas sai do Arcade para prototype/pager.ts, sem mudar o comportamento do Arcade", "cenários do UI Lab: jornada.map, jornada.map:mid, jornada.boss-choice, jornada.treasure e meta.sheet.jornada atualizados, mais a Ficha na página 2 e 3", "fotos a 390 e 1280 px dos cenários acima", "contrato visual run-campanha.md convertido para as três peças; run-historia.md aponta para a Ficha nova"]
agente: claude
superficie: ["run-campanha", "run-historia"]
aprovado: 2026-12-05
---

# Piloto da run da Campanha: mapa, Ficha e relíquia do chefe (estrutura)

## Pedido
Com a árvore em raízes aprovada, o usuário disse: "Vamos prosseguir com as outras partes planejadas do modo campanha". Do estudo de redesenho ([artefato](https://claude.ai/artifact/Y3zCLwBdWFAH7Z9a6RhME9)), ele escolheu (05/12/2026):
- **Mapa**: caminho A, Mesa do estrategista.
- **Ficha**: Ficha com 3 páginas (Técnicas, Talentos, Bolsa), com abas da equipe, também na História.
- **Ordem**: piloto com mapa, Ficha e relíquia do chefe. A loja, o moveset, as paradas e o fim ficam para tarefas próprias.

## Contexto
- `docs/decisoes.md` item 56: identidade chumbo, dourado e vermelho; papel só como objeto do mundo (a carta do mapa); forma da Campanha é o losango. A run da Campanha está na lista do que falta.
- `docs/visual/run-campanha.md` está "a converter".
- Peças do Arcade a reaproveitar ([run-arcade.md](../visual/run-arcade.md)):
  - Ficha fixa à esquerda (layout F, `pilotRunBar`);
  - Ficha em páginas (`sheetPages`, `installPager`);
  - medalhão (`.rpilot-relic-medal`);
  - baú laqueado (`chestArt`, `openChest`, `chestScreen`).

  Hoje elas leem o estado do Arcade. Só o pager e o desenho do baú são genéricos o bastante para sair dele.
- Código atual:
  - `mapScreen` e `mapView` estão em `index.ts`, com três colunas (`.jcol-l` HUD e loja; `.jcol-r` chefe, caminhos, "Sua run" e dica);
  - `openJornadaSheet` em `sheet.ts` é uma página de papel com abas por membro;
  - `bossChoiceScreen` e `treasureStop` também estão em `index.ts`.

## Plano
1. **Puro, com teste**:
   - o resumo da dica do nó (inimigos e recompensa a partir do nó do mapa);
   - o modelo das páginas da Ficha por membro (o que vai em Técnicas, Talentos e Bolsa; o apoio não tem Bolsa nem recuperação);
   - o estado do baú (fechado → aberto → escolhido → pego).
2. **Pager comum**: `prototype/pager.ts` recebe o pager do Arcade. O `roleta/common.ts` passa a usá-lo, sem mudar o que o jogador vê.
3. **Ficha da equipe** (`teamSheet.ts`): a janela nova com abas, topo fixo e 3 páginas. O `openJornadaSheet` passa a abri-la, e tanto a Campanha quanto a História a usam. A página Talentos mostra o progresso de cada ramo até o avançado, os encontros e as confluências, e um botão abre a árvore.
4. **Mesa do estrategista** (`mapTable.ts`): o `mapView` vira a mesa, com a coluna da Ficha à esquerda (a mesma Ficha, em modo fixo) e a carta do mapa no centro. A coluna da direita sai e o conteúdo dela vai para a dica do nó. Embaixo ficam a faixa de destinos e a legenda. No celular, a barra da run substitui o HUD dobrável. A loja do PC continua no lugar de hoje, até a tarefa da loja.
5. **Baú da relíquia** (`relicChest.ts`): o `bossChoiceScreen` e o `treasureStop` passam a usar o baú, com o desenho do Arcade (`chestArt`). Os três medalhões ficam em leque, a placa mostra a escolhida e Pegar acende depois. A evolução da relíquia inicial leva um selo.
6. **CSS mínimo** em `jornada-run.css` (arquivo novo, na camada de telas): grades, tamanhos e alvos de 44 px, nada além disso.
7. **UI Lab**, contrato visual, `docs/decisoes.md` (as três decisões no item 56), `docs/registro.md`, fragmento, check e fotos.

## Peças novas que são contrato com o código
Os nomes finais vão no contrato visual. O Codex não mexe neles:
- **Mesa**: `.jtable`, `.jtable-sheet`, `.jtable-card`, `.jtable-dest` (`data-node`, como hoje);
- **barra da run**: `.jrunbar`, com `data-open="sheet"`;
- **Ficha da equipe**: `.jteam-sheet`, com `data-tab`, `data-page-tab` e `data-page-turn`;
- **baú**: `.jchest`, `.jchest-medal` (`data-relic`) e `.jchest-plate`, com `data-choice="take"` no Pegar.

O `data-node`, o `data-abandon` e o `data-open` continuam como estão.

## Fora do escopo
- Regras, números e o save.
- A loja, o moveset, as paradas (eventos, descanso, treino), a revelação da classe e o fim da run: cada um em tarefa própria.
- A trilha da História: ela só ganha a Ficha nova.
- A árvore de talentos.
- O desenho final (materiais, ornamento, animação do baú além do abrir): é a tarefa `campanha-piloto-acabamento` do Codex, depois do merge.

## Decisões para o usuário
- A loja do PC continua no lugar de hoje até a tarefa da loja. Se a mesa ficar apertada, ela vira um botão na Ficha fixa.
- A História usa a mesma Ficha nova, mas a trilha dela não muda nesta tarefa.

## Achados
