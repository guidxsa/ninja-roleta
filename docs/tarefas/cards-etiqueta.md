---
objetivo: Os títulos de todos os cards de modo (Portão, História, Arcade e Campanha) passam a ser uma etiqueta de papel padronizada, no pé esquerdo do card, sem a sombra no centro da arte.
escopo: ["prototype/styles/shinobi/cards-etiqueta.css", "prototype/styles/index.css", "prototype/styles/shinobi/portao-home.css", "prototype/styles/shinobi/jornada-modos.css", "prototype/styles/shinobi/historia-capas.css", "docs/visual.md", "docs/tarefas/cards-etiqueta.md", "changelog.d/cards-etiqueta.md"]
fora: ["src/**", "prototype/**/*.ts", "prototype/carousel.cjs", "public/**", "scripts/**"]
pronto: ["npm run check verde", "fotos do UI Lab (gate.home:full, jornada.story.pick:full, jornada.story.pick:saved, roleta.lobby:full, jornada.path.setup:full) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal, sem erro no console e sem etiqueta quebrada ou cobrindo outra peça"]
agente: claude
aprovado: 2026-11-30
---

# Cards de modo: título em etiqueta de papel

## Pedido
"Vamos de etiqueta e aplica em todos os cards. Quero padronizar." O usuário escolheu a etiqueta entre as duas propostas da conversa (faixa de tinta embaixo e etiqueta de papel).

## Contexto
- **Hoje cada card tem um título diferente:**
  - nas capas do Portão, pincel creme no centro, sobre duas sombras radiais empilhadas que escurecem o centro da arte;
  - na História (Naruto e Sasuke), manuscrita pequena no centro, sobre a mesma sombra (`.mode-cover-face::before`);
  - no Arcade e na Campanha (Aventureiro e Ninja Experiente), manuscrita grande centralizada no alto do card.
- **A etiqueta:** um pedaço de papel com grão (`--sh-papel-5`) e tinta escura (`--paper-ink`), levemente inclinado, com a sombra dura das peças de papel. É o mesmo objeto da frase do painel do Arcade e dos estágios da Campanha (`docs/visual.md`, "objetos do universo").
- **Mock no UI Lab** (CSS injetado, 390 e 1440 px):
  - Com a etiqueta no pé esquerdo, a posição é a mesma em todos os cards. Nos cards sólidos, ela desce para logo acima da descrição.
  - Corrigir em relação ao mock: o tamanho variava de card para card, e "Ninja Experiente" quebrava em duas linhas no celular.

## Plano
1. **`cards-etiqueta.css`** (novo, importado no fim do `index.css`): uma regra só para o título de todos os cards (`.mode-cover-caption` do Portão, da História e das capas do Arcade e da Campanha).
   - Visual: papel, tinta escura, pincel (`--font-display`), inclinação de −2°, sombra dura.
   - Tamanho por faixa de tela, igual em todos os cards, numa linha só (`nowrap`).
   - Fica no pé esquerdo do card.
2. **Sem a sombra radial no centro da arte:** sai da capa da História (`historia-capas.css` e `jornada-modos.css`) e o véu sai das capas do Portão (`portao-home.css`). Ficam só as faixas escuras que já existem atrás dos controles (pontos, ⓘ, Girar).
3. **Cards sólidos (Arcade e Campanha):** a grade passa a ser nota, retratos, etiqueta e, na última linha, descrição e ação. A etiqueta fica acima da descrição, alinhada à esquerda.
4. **Carrosséis (Portão e Naruto):** a etiqueta fica acima dos pontos, sem cobri-los.
5. **Fechamento:** fotos do UI Lab nas 6 larguras, `docs/visual.md` (Portão, História, lobby do Arcade e Campanha) e o fragmento do changelog.

## Fora do escopo
- Texto, ordem e ações dos cards.
- As janelas (perspectiva, cardápio de classes).
- Os painéis no alto das telas.
- O TS.

## Decisões para o usuário
- **Agente:** o Codex não está neste container, e o Claude implementa como nas duas tarefas anteriores.

## Achados
- **Token sem uso:** `--cover-center-shade` (`prototype/styles/tokens.css`) ficou sem uso depois que a sombra no centro das capas saiu. O arquivo está fora do escopo e não foi mexido.
