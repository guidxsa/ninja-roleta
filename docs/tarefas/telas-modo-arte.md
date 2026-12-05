---
objetivo: Acabamento das telas de modo (Arcade, História e Campanha) e do resumo da origem no celular, com fundo novo nos cards do Arcade e da Campanha e o Naruto aparecendo no card dele.
escopo: ["prototype/styles/**", "prototype/art.ts", "prototype/modeCard.ts", "public/img/cenas/**", "docs/visual/menus.md", "docs/visual/run-arcade.md", "docs/tarefas/telas-modo-arte.md", "changelog.d/telas-modo-arte.md"]
fora: ["prototype/roleta/**", "prototype/jornada/**", "prototype/registry.ts", "prototype/lab/**", "src/**", "tests/**", "scripts/**", "public/img/ninja/**", "public/img/viloes/**", "public/img/jornada/**", "public/img/shinobi/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (scripts/revisar-visual.ts) de roleta.lobby, roleta.lobby:full, jornada.story.pick, jornada.story.pick:saved, jornada.path.menu, jornada.path.setup, jornada.path.setup:saved e roleta.origin:rolled em 360, 390, 768, 1024, 1280 e 1440 px, com e sem movimento, sem rolagem horizontal nem erro no console", "os cards do Arcade e da Campanha mais altos na tela, sem o vão grande embaixo do título", "o Naruto visível no card Naruto da História em todos os tamanhos", "o rótulo do caminho (Aventureiro, Ninja Experiente) no card de continuar da Campanha com a mesma fonte e o mesmo chip dos outros cards", "imagem nova em WebP, até 400 KB cada", "ids, data-* e classes do TS sem mudança"]
agente: codex
superficie: ["menus", "run-arcade"]
aprovado: 2026-12-04
---

# Telas de modo: arte e distribuição

## Pedido
Do usuário, sobre as telas de modo no staging:
- Arcade: "nesses cards o painel parece estar com baixa definição e os cards parecem estar muito em baixo"; "Junto ao codex, elabora uma nova arte de fundo para esse card/outro design".
- História: "Tem um modo chamado naruto, mas ele nem mesmo aparece na arte."
- Campanha: "problemas parecidos com a de arcade na distribuição dos cards", "baixa qualidade visual"; no card de continuar, "a fonte do 'Aventureiro', o indicativo do modo nem mesmo se mantem".
- Resumo da origem no celular: "o espaçamento" não ficou bom.

## Contexto
A parte 1 ([telas-modo](telas-modo.md), PR #189) fez a lógica: "Jogar" no lugar de "Girar", o chip de desempenho que abre o Histórico do caminho, o ⓘ da Campanha removido e o cenário `roleta.origin:rolled` no UI Lab. Esta parte é só a arte, área do Codex.

## Briefing visual
1. **Fundo dos cards do Arcade e da Campanha** (`modeCoverBackground` em `prototype/modeCard.ts`; estilos em `prototype/styles/shinobi/jornada-modos.css` e `cards-etiqueta.css`): o fundo atual parece de baixa definição quando esticado. Desenhar um fundo novo (imagem WebP em `public/img/cenas/` ou composição em CSS) para cada caminho, nítido do celular ao 1440 px, na identidade chumbo, dourado e vermelho ([docs/visual.md](../visual.md)). Aventureiro e Ninja Experiente devem se distinguir.
2. **Distribuição**: nas telas do Arcade (`roleta.lobby`) e da Campanha (`jornada.path.menu`), os cards ficam baixos, com um vão entre o título e eles. Subir os cards e equilibrar a altura do painel no celular e no PC.
3. **Card Naruto da História** (`jornada.story.pick`): ele usa a cena `dia` com o foco de `perspectiva-naruto` em `prototype/art.ts` (`SCENES`), e o Naruto não aparece. Trocar por uma arte ou um recorte em que ele apareça, sem mexer no card Sasuke.
4. **Card de continuar da Campanha** (`jornada.path.setup:saved`): o rótulo do caminho perde a fonte e o chip do modo. Igualar aos outros cards.
5. **Resumo da origem no celular** (`roleta.origin:rolled`, 360 e 390 px): acertar o espaçamento entre o resumo, a ficha e o botão.
6. **CSS morto**: apagar as regras de `.gate-subtitle-info` em `prototype/styles/shinobi/menus-chumbo.css` (o botão saiu na parte 1).

Não mudam: `data-choice`, `data-cover`, `data-history`, `.mode-cover-hit`, `.mode-cover-history`, `.mode-card--split`, `.sticky-cta`, `.primary` e os ids das telas.

## Fora do escopo
- Texto, lógica e o Histórico (parte 1, já no staging).
- Retratos de personagem (`public/img/ninja`, `jornada`) e as texturas de `public/img/shinobi/`.

## Decisões para o usuário
- O fundo novo pode ser imagem ou CSS; o Codex escolhe pelo que fica mais nítido e mais leve.

## Achados
