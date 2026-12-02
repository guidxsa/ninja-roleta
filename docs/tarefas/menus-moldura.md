---
objetivo: Os cards das telas de menu trocam o pergaminho com rolos por uma placa no chumbo da barra, com filete dourado fino e canto cortado; o painel perde a moldura; o item ativo da lateral vira uma fita vermelha. As etiquetas e o selo continuam.
escopo: ["prototype/styles/shinobi/menus-moldura.css", "prototype/styles/index.css", "docs/visual/menus.md", "docs/tarefas/menus-moldura.md", "changelog.d/menus-moldura.md"]
fora: ["src/**", "prototype/**/*.ts", "public/**", "scripts/**"]
pronto: ["npm run check verde", "fotos do UI Lab (gate.home:full, roleta.lobby:full, jornada.story.pick:saved, jornada.path.setup:full, jornada.path.menu) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "foco visível nos cards e na lateral", "cenas, runs e combate sem mudança"]
agente: claude
aprovado: 2026-11-30
superficie: ["menus"]
---

# Menus: moldura moderna

## Pedido
O usuário viu o meio-termo no UI Lab ("estruturalmente está excelente") e escolheu essa direção para os menus. O meio-termo mantém o mundo de papel e tinta nas etiquetas e no selo e moderniza a moldura.

## Contexto
- **Estudo no UI Lab** (CSS injetado): atual × três direções (tinta, laca ousada, moldura premium) × meio-termo.
- **Escopo do contrato de Menus:** a mudança vale para as telas de menu. As cenas e as runs continuam com o pergaminho, porque a Base diz que o papel é história e recompensa.

## Plano
1. **`prototype/styles/shinobi/menus-moldura.css`** (novo, importado no fim do `index.css`), só para `.gate.jhub` e a navegação:
   - **Cards:** saem os rolos (`.scroll-roll`). O fundo do card vira a placa no chumbo da barra (`--sh-sumi-2`), com filete dourado fino (`color-mix` do `--gold`) e o canto de baixo à direita cortado em diagonal (`clip-path` no `::before`, como manda a regra do chanfro). Um traço dourado fecha o corte, e a arte acompanha o canto cortado.
   - **Hover e foco:** o filete fica vermelho, e o botão de ação do card (`.mode-cover-action`) acende em vermelho, com a ponta cortada. O anel de foco segue visível por dentro.
   - **Painel:** sai a moldura, fica uma linha dourada embaixo.
   - **Lateral:** o item ativo vira uma fita vermelha com a ponta cortada; o hover vira um traço vermelho à esquerda.
   - **Barra inferior:** o traço da aba ativa ganha as pontas cortadas.
   - Tudo por token, sem cor solta.
2. **`docs/visual/menus.md`:** a identidade passa a ser placa de chumbo com filete dourado e canto cortado, mais etiqueta de papel e selo de laca. As seções Composição e Navegação descrevem as novas peças.
3. **Fechamento:** fotos nas seis larguras, foco por teclado e o fragmento do changelog.

## Fora do escopo
- O conteúdo dos cards: excesso de texto e enquadramento das artes ficam numa tarefa própria, logo depois desta.
- Cenas, runs, combate, janelas e Registro.

## Decisões para o usuário
- **Agente:** o Codex não está neste container, e o Claude implementa, como nas tarefas visuais anteriores.

## Achados
