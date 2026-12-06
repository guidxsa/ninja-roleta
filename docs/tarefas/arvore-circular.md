---
objetivo: A árvore em raízes do Comum ganha a tela em círculo do estudo (uma tela só, sem abas, com zoom, arrasto limitado, mapa pequeno e centralizar), o detalhe com Pede e Abre e a rota sugerida, com estrutura estável e CSS mínimo para o acabamento do Codex.
escopo: ["prototype/jornada/talentTree.ts", "prototype/jornada/treeCamera.ts", "prototype/jornada/rootTree.ts", "src/core/jornada/talents.ts", "src/data/strings/jornada.ts", "prototype/styles/jornada-tree.css", "prototype/lab/scenarios/jornadaRun.ts", "prototype/lab/fixtures/jornada.ts", "tests/**", "docs/jornada/talentos.md", "docs/visual/componentes/arvore-talentos.md", "docs/tarefas/arvore-circular.md", "changelog.d/arvore-circular.md"]
fora: ["src/data/jornada/talents.ts", "src/data/jornada/balance.ts", "src/data/balance.ts", "src/core/roleta/**", "prototype/roleta/**", "prototype/styles/shinobi/**", "public/img/**"]
pronto: ["npm run check verde", "teste da rota sugerida (função pura no core)", "a árvore do Comum aparece inteira numa tela em círculo, sem abas: raízes na borda, avançados, encontros, confluências e centro", "tocar num talento aproxima e abre o detalhe; tocar fora volta à vista de antes; o arrasto e o zoom têm limite; mapa pequeno e botão de centralizar", "detalhe com Pede e Abre; rota sugerida que liga e desliga", "névoa: só aparece o que dá para aprender e o passo seguinte", "teclado: Tab e setas andam pelos selos; com menos movimento, a câmera troca sem animar", "Uchiha, Hyuuga, prodígio e Naruto seguem na tela de abas", "fotos do UI Lab em 390 e 1280 px"]
agente: claude
superficie: ["componentes/arvore-talentos"]
aprovado: 2026-12-05
---

# Árvore em círculo (estrutura)

## Pedido
Depois da versão 2 do [estudo da run da Campanha](https://claude.ai/artifact/Y3zCLwBdWFAH7Z9a6RhME9), o usuário escolheu os recomendados: "Vamos seguir com os recomendados. Me apresente as telas finalizadas pelo codex depois". Para a árvore, isso é a tela em círculo em chumbo com traço dourado, e as dicas de build no detalhe do talento (Pede e Abre) e na rota sugerida. O lembrete na run fica para depois.

## Contexto
- Regra da árvore em raízes: [talentos.md](../jornada/talentos.md#comum-campanha) (PR #219). Referência visual: o [protótipo por classe](https://claude.ai/artifact/U87UAquHYTfHJ4NsnyJmq6) (câmera com limite, mapa pequeno, zoom ao escolher e volta ao soltar) e o estudo v2.
- Tarefa com as duas partes ([delegacao.md](../processo/delegacao.md#tarefa-com-as-duas-partes)): esta branch entrega a estrutura com CSS mínimo; o acabamento vai ao Codex depois do merge, no contrato `arvore-circular-visual`.

## Plano
1. Core: `suggestedRoute(owner, nodes, ctx)` em `src/core/jornada/talents.ts`: o próximo encontro, confluência ou centro ao alcance, pelo menor custo que falta (empate: o que junta mais ramos já começados), e os talentos do caminho até ele. Teste.
2. `prototype/jornada/rootTree.ts`: posições dos anéis (raiz, bifurcação, meio, avançado, encontro, confluência, centro) a partir dos dados, em SVG; névoa (só o aprendido, o que dá para aprender e o passo seguinte).
3. `prototype/jornada/treeCamera.ts`: zoom e arrasto com limite, toque aproxima e soltar volta, mapa pequeno, centralizar; teclado; menos movimento sem animação.
4. `talentTree.ts`: árvore com `center` usa a tela nova; as outras seguem nas abas. Detalhe com Pede e Abre; botão Rota.
5. Textos em `strings/jornada.ts`; cenários do UI Lab (`jornada.talents:raizes`, `:raizes-centro`, um novo no começo da run); docs (rota sugerida em `talentos.md`, contrato visual da árvore); fragmento.

## Ids e classes que viram contrato (para o Codex)
`data-node` nos selos, `data-zoom`, `data-center`, `data-route`, `data-learn`, `.jt-root` (o mapa), `.jt-mini`, `.jt-detail`; estados `st-owned`, `st-available`, `st-next`, `st-fog`, `st-excluded` e `is-route`.

## Fora do escopo
- Acabamento visual (chumbo, traço dourado, selos, gaveta do celular, movimento ao aprender): contrato `arvore-circular-visual`, do Codex.
- Uchiha, Hyuuga, prodígio e Naruto na forma de raízes; o lembrete na run; mapa, Ficha e paradas (lotes seguintes).
- Números da árvore.

## Decisões para o usuário
1. A rota sugerida mira o próximo encontro, confluência ou centro mais barato de completar; não escolhe ramo novo por você.
2. A tela abre aproximada no último talento aprendido (no começo da run, na vista inteira).

## Achados
