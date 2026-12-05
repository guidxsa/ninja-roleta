---
objetivo: Três ajustes de estrutura e texto da avaliação dos menus (PR #200). Com partida salva, o card do caminho na Campanha abre na face "Partida salva". O chip de desempenho do Arcade diz que é o Histórico. A janela Classe aleatória cita a recompensa uma vez só, na faixa.
escopo: ["prototype/jornada/index.ts", "prototype/modeCard.ts", "prototype/roleta/screens/lobby.ts", "prototype/styles/shinobi/jornada-modos.css", "prototype/styles/shinobi/menus-chumbo.css", "src/data/strings/**", "prototype/lab/**", "tests/**", "docs/visual/menus.md", "docs/ui-lab/**", "docs/tarefas/menus-retomada.md", "changelog.d/menus-retomada.md"]
fora: ["src/core/**", "src/data/balance*", "public/**", "prototype/gate.ts", "prototype/gateCover.ts", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "jornada.path.setup:saved e :other abrem no slide Partida salva, com Continuar aventura visível sem tocar nos pontos; Nova aventura vira o segundo slide", "o chip do Arcade (roleta.lobby:full) mostra a palavra Histórico ao lado do relógio e continua abrindo o histórico do caminho", "jornada.path.random cita a relíquia só na faixa", "a regra da recompensa não muda", "testes do carrossel da Campanha e do chip", "ids, data-* e classes do TS sem mudança, fora a ordem dos slides"]
agente: claude
superficie: ["menus"]
aprovado: 2026-12-05
---

# Retomada da Campanha, chip do Histórico e recompensa do sorteio (estrutura)

## Pedido
"Agora os itens 2 a 5 da avaliação dos menus." Este contrato cobre os itens 2 (retomada da Campanha), 4 (chip do Arcade) e 5 (recompensa repetida). O item 3 (capas do Início) é a tarefa inicio-capas, do Codex.

## Plano
1. **Retomada** (`addCampaignProgress`): com partida salva, a ordem dos slides passa a ser Partida salva e depois Nova aventura. Os rótulos dos pontos e do leitor de tela acompanham a ordem nova. Quem quer começar outra run arrasta ou toca no segundo ponto.
2. **Chip do Histórico** (`splitCoverCard`): o chip passa a ser `relógio + Histórico · <desempenho>`, com a palavra numa string nova. O CSS fica mínimo, sem mudar o desenho do chip.
3. **Recompensa** (`randomClassDialog`): a frase "Quem deixa a sorte escolher começa com uma relíquia comum extra." sai do parágrafo (`randomDesc`). A faixa "Recompensa: +1 relíquia comum" fica.
4. Cenários do UI Lab conferidos, testes, `docs/visual/menus.md` e o fragmento do changelog.

## Fora do escopo
- As capas do Início e a placa do Portão (tarefa inicio-capas).
- O valor da recompensa do sorteio (regra).
- A História: o card do Naruto continua abrindo na capa da perspectiva.

## Achados
