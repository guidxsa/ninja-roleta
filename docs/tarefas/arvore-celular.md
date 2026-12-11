---
objetivo: A árvore em raízes do Comum vira uma tela só, boa no celular e no PC. O mapa em círculo fica fixo e inteiro no quadro, sem câmera. Cada ramo tem um ícone, e os ramos abrem um recorte com alvos grandes. A legenda dos estados filtra, a rota sugerida é um cartão e a ficha do talento aparece embaixo. No PC, a coluna da esquerda mostra os ramos, a legenda e a rota. Estrutura e CSS mínimo; o acabamento é do Codex.
escopo: ["prototype/jornada/talentTree.ts", "prototype/jornada/treeCamera.ts", "prototype/jornada/rootTree.ts", "prototype/jornada/rootTreeScreen.ts", "prototype/jornada/theme.ts", "src/data/strings/jornada.ts", "prototype/styles/jornada-tree.css", "prototype/lab/scenarios/jornadaRun.ts", "tests/**", "docs/visual/componentes/arvore-talentos.md", "docs/tarefas/arvore-celular.md", "changelog.d/arvore-celular.md"]
fora: ["src/core/**", "src/data/jornada/**", "src/data/balance.ts", "prototype/roleta/**", "prototype/styles/shinobi/**", "public/img/**"]
pronto: ["npm run check verde", "teste das funções puras (mapa inteiro cabe no quadro com o centro no meio; no celular, os selos tocáveis ficam a 44 px; recorte com os dois encontros na fileira 5; ícone de cada ramo)", "mapa fixo, sem câmera, zoom nem mapa pequeno (treeCamera.ts sai)", "todo selo leva o ícone do ramo; combinações levam os ícones dos ramos que juntam; o centro leva o emblema do Comum do Arcade", "no celular, no mapa inteiro, só raízes, encontros e centro são tocáveis; o recorte do ramo tem fileiras com alvos de 44 px", "lista dos ramos com progresso abre o recorte; Mapa inteiro volta", "legenda dos estados filtra o mapa; cartão da rota leva ao alvo; botão Rota liga e desliga o traçado", "ficha embaixo: no celular no lugar da rota e da legenda; no PC, faixa de 3 colunas sob o mapa; Esc e o X fecham", "desktop com a coluna da esquerda (ramos, legenda, rota) e o mapa à direita", "padrão de fundo das telas da árvore com o símbolo da roleta do Arcade de cada classe (themeMotif em theme.ts)", "as outras classes seguem com a árvore em abas", "issue #221 fechada no PR"]
agente: claude
superficie: ["componentes/arvore-talentos"]
aprovado: 2026-12-05
---

# Árvore em raízes: tela única (estrutura)

## Pedido
O usuário reprovou a primeira adaptação para o celular, que usava câmera, zoom de escolher e gaveta. Os motivos:
- "Precisamos fazer alguma adaptação mais agressiva para o mobile."
- O símbolo do centro estava desatualizado: deve ser o do Comum da roleta do Arcade.
- No PC, a direita tinha "muito espaço não utilizado".
- Ideias dele: uma área menor com ícones maiores, sem o nome ao lado e com uma legenda; uma tela só, com a descrição num popup embaixo; e talentos ligados à "árvore deles" pelo mesmo ícone.

Ele pediu ao Codex um estudo de desenho e aprovou a direção do estudo ("Aprovado", 05/12/2026). Issue #221: os selos tinham ~15 px na árvore inteira a 390 px.

## Plano
1. `rootTree.ts` (puro, com teste):
   - `fullMap`: o círculo no quadro, com anéis por tier e o nome de cada ramo;
   - `branchMap`: o recorte em fileiras, da raiz às confluências;
   - `branchIcon`, `familyOf`, `rootLook` (névoa) e `tappableInFullMap`.
2. `rootTreeScreen.ts`: a tela nova, só para a classe com centro (hoje, o Comum). O `talentTree.ts` volta à tela em abas das outras classes e encaminha para ela.
3. CSS mínimo em `jornada-tree.css`: grade do PC (coluna e mapa), altura do quadro, selos, ficha. O desenho final é a tarefa `arvore-celular-acabamento` (Codex), que porta o CSS do estudo.
4. Contrato visual da árvore, fragmento, check e fotos a 390 e 1280 px.

## Peças novas que são contrato com o código
`.jt-rooted`, `.jt-rlayout` (`.detail-on`), `.jt-plot` (`.is-sector`), `.jt-rnode` (`data-node`, `.mark`, `.sel`, `.is-route`, `.dim`, `.just`), `.jt-rseal` (`look-*`, `tier-*`), `.jt-ricons`, `.jt-rtag`, `.jt-rname`, `.jt-rrow`, `.jt-rbranches` (`data-goto`), `.jt-rkey` (`data-filter`), `.jt-rroute` (`.jt-rroute-go`), `.jt-rdetail` (`data-dismiss`, `data-buy`), `data-overview`, `data-route`.

## Fora do escopo
- Regras e números.
- A árvore em raízes das outras classes.
- O desenho final, que é do Codex.

## Entrega (pedido do usuário)
Nada de PR antes do teste. A branch do Codex sai desta branch local. O usuário testa a versão completa localmente e, com o "ok" dele, os dois PRs entram em sequência.
