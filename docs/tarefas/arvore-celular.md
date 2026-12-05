---
objetivo: A árvore em círculo do Comum fica boa de usar no celular. De longe a tela é um mapa e de perto é para escolher; ela abre de perto, com atalhos para os ramos e o detalhe numa gaveta. Estrutura e CSS mínimo para o acabamento do Codex.
escopo: ["prototype/jornada/talentTree.ts", "prototype/jornada/treeCamera.ts", "prototype/jornada/rootTree.ts", "src/data/strings/jornada.ts", "prototype/styles/jornada-tree.css", "prototype/lab/scenarios/jornadaRun.ts", "tests/**", "docs/visual/componentes/arvore-talentos.md", "docs/tarefas/arvore-celular.md", "changelog.d/arvore-celular.md"]
fora: ["src/core/**", "src/data/jornada/**", "src/data/balance.ts", "prototype/roleta/**", "prototype/styles/shinobi/**", "public/img/**"]
pronto: ["npm run check verde", "teste das funções puras novas (espaçamento mínimo dos selos, selo mais perto do toque, ponto de chegada do ramo)", "abaixo de 768 px: longe do zoom de escolher, tocar só aproxima a região (o selo mais perto do dedo); perto, tocar escolhe", "abaixo de 768 px a tela abre no zoom de escolher, no último talento aprendido ou, no começo da run, numa raiz à venda", "chips dos ramos (só abaixo de 768 px) levam a câmera ao ramo, com marca de quem tem algo para comprar", "detalhe em gaveta: fechada mostra o nome e o Aprender; tocada ou puxada abre o resto; sem talento escolhido, some no celular", "mapa pequeno tocável leva à árvore inteira", "o zoom vai para o CSS (--jt-zoom) e os nomes têm piso de 12 px na tela", "desktop igual ao de hoje", "issue #221 fechada no PR"]
agente: claude
superficie: ["componentes/arvore-talentos"]
aprovado: 2026-12-05
---

# Árvore em círculo no celular (estrutura)

## Pedido
"A visualização para o mobile parece estar bem prejudicada mesmo": o usuário aprovou o plano de seis pontos e quer testar uma versão local antes do merge para o staging. Issue #221: selos de ~15 px na árvore inteira a 390 px; nomes de ~8,5 px no zoom de escolher; a árvore fica com ~360 px de altura quando o detalhe está aberto.

## Plano
1. `rootTree.ts`, funções puras com teste:
   - `minSpacing(layout)`: a menor distância entre dois selos;
   - `nearestNode(layout, ids, x, y, raio)`: o selo mais perto de um ponto;
   - `branchFrontier(...)`: o ponto do ramo onde a câmera chega (o último aprendido ou à venda; senão, a raiz).
2. `treeCamera.ts`:
   - zoom de escolher `near` = 44 px dividido pelo `minSpacing`, só abaixo de 768 px;
   - `isFar()`, `goTo(x, y, k)` sem guardar a vista e `toWorld`;
   - `--jt-zoom` no `.jt-root`.
3. `talentTree.ts`:
   - no celular, longe, tocar aproxima e não escolhe; perto, escolhe;
   - abre de perto;
   - chips dos ramos `nav.jt-rbranches` com `data-goto`;
   - gaveta: `.jt-detail.full` e o botão `data-sheet`, com puxar ou tocar;
   - o mapa pequeno vira botão `data-center`.
4. CSS mínimo em `jornada-tree.css`: piso dos nomes, chips, gaveta e sumir sem escolha. O resto do desenho é a tarefa `arvore-celular-visual` (Codex).
5. Contrato visual da árvore, fragmento, check e fotos a 360 e 390 px.

## Peças novas que são contrato com o código
`data-goto`, `data-sheet`, `.jt-rbranches`, `.jt-detail.full`, `--jt-zoom` no `.jt-root`, `.jt-minibtn`.

## Fora do escopo
Regras e números, outras classes, o desenho final (gaveta, chips, fileira de botões, tamanho dos selos), que é o Codex.

## Entrega (pedido do usuário)
Não abrir PR antes do teste. A branch do Codex (`feature/arvore-celular-visual`) sai desta branch local. O usuário testa a versão completa no UI Lab local e, com o "ok" dele, entram os dois PRs em sequência.
