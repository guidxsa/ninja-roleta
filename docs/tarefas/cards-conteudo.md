---
objetivo: Cards e painéis dos menus mais enxutos e artes bem enquadradas - frases dos cards na dica, chip curto, painel da Campanha só com o título, foco próprio nas capas e no card do Naruto e card do Sasuke mais claro.
escopo: ["prototype/modeCard.ts", "prototype/gateCover.ts", "prototype/art.ts", "prototype/jornada/index.ts", "prototype/styles/shinobi/cards-etiqueta.css", "prototype/styles/shinobi/historia-capas.css", "prototype/styles/shinobi/jornada-modos.css", "src/data/strings/roleta.ts", "src/data/strings/jornada.ts", "docs/visual/menus.md", "docs/visual.md", "docs/tarefas/cards-conteudo.md", "changelog.d/cards-conteudo.md"]
fora: ["src/core/**", "src/state/**", "src/data/balance*", "public/**", "scripts/**"]
pronto: ["npm run check verde", "fotos do UI Lab (gate.home:full, roleta.lobby:full, jornada.story.pick:saved, jornada.path.setup:full) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "rosto do Naruto e da Sakura inteiros na capa da História; ninja inteiro na capa da Campanha; rostos do Monte Hokage visíveis no card do Naruto; Sasuke visível no card dele", "frase e motivo de bloqueio na dica e para o leitor de tela"]
agente: claude
aprovado: 2026-11-30
superficie: ["menus"]
---

# Conteúdo dos cards dos menus

## Pedido
Depois do levantamento card a card, o usuário escolheu as quatro mudanças: frases dos cards na dica, painel da Campanha enxuto, enquadramento das artes e card do Sasuke mais claro.

## Plano
1. **Frases na dica** (`prototype/modeCard.ts`, cards sólidos do Arcade e da Campanha): a frase sai da vista e vai para a dica do card (`tip`). Também fica para o leitor de tela (`sr-only`). No card travado, o motivo continua na dica (como manda o `AGENTS.md`) e sai da vista.
2. **Chip curto** (`src/data/strings/roleta.ts`): "8 partidas · 2 vitórias · Melhor ciclo 1" vira "8 runs · 2 vitórias · ciclo 1".
3. **Painel da Campanha** (`prototype/jornada/index.ts`): a tira fica só com o título ("Três estágios, um chefe sorteado em cada"). Os três estágios vão para a dica da tira, que ganha foco por teclado.
4. **Enquadramento** (`prototype/art.ts`, `prototype/gateCover.ts`):
   - chaves próprias para as capas do Portão (`capa-historia`, sobre o arquivo `jornada`; `capa-campanha`, sobre `caminho-ninja`), com foco no rosto do Naruto e da Sakura e no ninja;
   - foco mais alto em `perspectiva-naruto`, para mostrar os rostos do Monte Hokage com o Naruto.
5. **Card do Sasuke** (`prototype/styles/shinobi/historia-capas.css`): foco no Sasuke e um leve clareamento da arte só no card. A janela continua com a arte original.
6. **Fechamento:** `docs/visual/menus.md` (o card mostra etiqueta, números e ação; frase e motivo vão na dica), a tabela de vagas no `docs/visual.md` e o fragmento do changelog.

## Fora do escopo
- Arte nova.
- A moldura (tarefa menus-moldura).
- Os cards de partida salva da Campanha (carrossel de continuar).

## Decisões para o usuário
- **Agente:** o Codex não está neste container, e o Claude implementa, como nas tarefas visuais anteriores.

## Achados
