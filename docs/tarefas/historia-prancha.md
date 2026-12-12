---
objetivo: Refazer a prancha, a cena em quadros e a abertura do capítulo da História no layout de página de mangá da maquete do estudo, com quadros de forma fixa que recebem a imagem da vaga depois (recorte para caber, arte do arco sem vaga, carga preguiçosa).
escopo: ["prototype/styles/jornada*.css", "prototype/styles/shinobi/jornada*.css", "prototype/jornada/scene.ts", "prototype/jornada/index.ts", "prototype/lab/scenarios/jornadaRun.ts", "docs/visual/run-historia.md", "docs/tarefas/historia-prancha.md", "docs/ui-lab/SCREEN_INVENTORY.md"]
fora: ["src/**", "tests/**", "public/img/**", "prototype/jornada/battle*", "prototype/styles/tokens.css"]
pronto: ["npm run check verde", "UI Lab em 390 e 1280 de jornada.trail:prancha, jornada.trail:late, jornada.chapter, jornada.event:panels e jornada.extra, com e sem imagem nas vagas, conferido contra a maquete do estudo", "sem rolagem lateral em 375", "nenhuma imagem entra"]
agente: claude
superficie: ["run-historia"]
aprovado: 2026-12-11
---

# Prancha da História como página de mangá

## Pedido
"Eu quero ver se seu resultado ao menos é satisfatório, faça você mesmo." O usuário pediu que o Claude faça o visual, fora da divisão de áreas (o Codex faz o visual); a decisão é dele.

## Referência
A maquete do estudo do modo História (trilha, cena, abertura e celular). O resultado do PR #263 virou moldura com arte dentro e caixas embaixo; não segue a maquete.

## Plano
- **Prancha**: página de mangá na coluna do meio, com medianiz inclinada e canto em diagonal. Vividos numa linha de cima, com a arte e o selo de feito; o atual largo, com tipo, nome, linha de narração e o botão dentro do quadro; os próximos na linha de baixo, inclinados, só ícone e tipo. Extras dentro da página.
- **Cena**: a página com o quadro principal grande (a arte) e quem está em cena num quadro próprio, a fala num balão de chumbo e as respostas num quadro próprio.
- **Abertura do capítulo**: a arte num quadro grande inclinado; ao lado, o nome, a narração e o botão.
- **Imagens**: o quadro tem forma fixa; a imagem preenche com recorte (`object-fit: cover`), carrega depois (`loading="lazy"`, `decoding="async"`) e, sem vaga, cai na arte do arco.
- Celular: um quadro por linha, botão preso no pé.

## Fora do escopo
Imagens, regra, dado e texto do jogo, a luta, a Campanha e o Arcade (as telas da Campanha que usam `sceneScreen` não mudam).

## Decisões para o usuário

## Achados
