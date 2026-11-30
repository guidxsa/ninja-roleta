---
objetivo: As capas de Arcade, História e Campanha do Portão mostram só o título, no pincel dos letreiros dos painéis, sem a frase e sem o "Jogar" escritos.
escopo: ["prototype/gateCover.ts", "prototype/styles/shinobi/portao-home.css", "src/data/strings/ptBR.ts", "docs/visual.md", "docs/tarefas/portao-titulos.md", "changelog.d/portao-titulos.md"]
fora: ["src/core/**", "src/state/**", "src/data/balance*", "prototype/jornada/**", "prototype/roleta/**", "prototype/carousel.cjs", "prototype/styles/shinobi/jornada-modos.css", "public/**", "scripts/**"]
pronto: ["npm run check verde", "fotos do UI Lab (gate.home, gate.home:full) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal, sem erro no console e sem título cortado"]
agente: claude
aprovado: 2026-11-30
---

# Portão: capas só com o título

## Pedido
O usuário pediu uma análise das telas com o Impeccable em todas as larguras. Nos cards de Arcade, Campanha e História não precisa de descrição escrita, só um título numa fonte parecida com a dos títulos dos painéis. Ele pediu também para testar as duas fontes e escolher a melhor.

## Contexto
- **Tarefa anterior:** [portao-carrossel](portao-carrossel.md), PR #137, já no staging.
- **Títulos hoje:** as capas (`prototype/gateCover.ts`) usam a manuscrita (`--font-hand`, Kalam), com a frase do modo e o "Jogar" embaixo.
- **Letreiros dos painéis:** usam o pincel (`--font-display`, Shojumaru), em creme com a sombra dura vermelha e preta (`.jlogo .l2`).
- **Teste das duas fontes no UI Lab** (CSS injetado, 390 e 1440 px): o pincel repete o letreiro "Modo Arcade" do painel que a capa abre e lê melhor sobre as artes cheias, como a da História, graças à sombra dura. A manuscrita fica mais leve, mas destoa dos painéis. **Escolhido: o pincel.**

## Plano
1. **`gateCover.ts`:** sai o "Jogar" e a frase deixa de aparecer. Ela continua como descrição só para leitor de tela (`sr-only`, no `aria-describedby`), para não perder a informação.
2. **`portao-home.css`:** título no pincel, em creme com a sombra dura dos letreiros. O tamanho acompanha a largura da capa (container), sem cortar "Campanha" em nenhuma faixa. A grade passa a centralizar só o título.
3. **Strings:** sai o `gateCover.cta`, que fica sem uso.
4. **Fechamento:** fotos do UI Lab nas 6 larguras, `docs/visual.md` (Portão) e o fragmento do changelog.

## Fora do escopo
- Os títulos dos cards dentro das telas de modo (Aventureiro, Ninja Experiente, Naruto, Sasuke).
- O resto do layout.
- Os achados da análise que não tratam das capas, que viram issues.

## Decisões para o usuário
- **Agente:** o Codex não está neste container, e o Claude implementa como na tarefa anterior.

## Achados

- **Tablet nas telas de modo:** em 768 px, as telas do Arcade, da História e da Campanha deixam de 40 a 50% da altura vazia embaixo dos pergaminhos, que não crescem com a tela. O Portão, com o carrossel, ocupa melhor a altura.
- **Títulos dos cards nas telas de modo:** Aventureiro, Ninja Experiente, Naruto e Sasuke seguem na manuscrita, enquanto os letreiros dos painéis e agora as capas do Portão usam o pincel.
