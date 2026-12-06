---
objetivo: A nota da legenda do mapa da Campanha passa do papel para chumbo com filete dourado, como no estudo do Codex aprovado pelo usuário, no PC e no celular.
escopo: ["prototype/styles/jornada-run.css", "docs/visual/run-campanha.md", "docs/tarefas/campanha-legenda-chumbo.md", "changelog.d/campanha-legenda-chumbo.md"]
fora: ["src/**", "prototype/jornada/**", "prototype/roleta/**", "public/img/**"]
pronto: ["npm run check verde", "legenda (.jtable-legend) em chumbo com grão de sumi e filete dourado fino, título em dourado, rótulos em --text e ícones na cor do tipo, como a seção legenda do estudo (Chumbo com filete dourado)", "contraste AA do título e dos rótulos (o estudo mediu 8,15:1)", "PC: nota presa na borda direita da carta; celular: duas colunas abaixo dos destinos", "fotos de jornada.map:mid a 390, 1280 e 1920 px"]
agente: codex
superficie: ["run-campanha"]
aprovado: 2026-12-06
---

# Legenda do mapa em chumbo

## Pedido
No estudo de texturas da legenda (06/12/2026), o Codex recomendou "Chumbo com filete dourado", e o usuário aprovou a estilização e a composição de cores.

## Briefing visual (para o Codex)
- **Arquivo**: só o `prototype/styles/jornada-run.css`, na regra da `.jtable-legend` e dos itens dela.
- **Referência**: a seção `legenda`, versão "Chumbo com filete dourado", de `C:/Users/guird/AppData/Local/Temp/claude/s/533079333222/scratchpad/estudo-trilhas/estudo.html`.
- **Não muda**: `.jtable-legend`, `.jlegend-chips`, `.jlegend-chip`, as dicas e a posição na mesa.
- **Em paralelo**: outra tarefa (`campanha-mapa-trilhas`, do Claude) mexe no desenho dos nós e das trilhas. Não toque em nada além da legenda.

## Fora do escopo
- As trilhas, os nós, o papel da carta e o cabeçalho.

## Achados
