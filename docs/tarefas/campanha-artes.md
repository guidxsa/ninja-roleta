---
objetivo: Ilustrações próprias nos três estágios da Campanha, no lugar dos desenhos provisórios em SVG.
escopo: ["public/img/cenas/g1.*", "public/img/cenas/g2.*", "public/img/cenas/g3.*", "public/img/LEIAME.md", "prototype/art.ts", "prototype/styles/jornada-run.css", "docs/visual.md", "docs/visual/run-campanha.md", "docs/registro.md", "docs/tarefas/campanha-artes.md", "changelog.d/campanha-artes.md"]
fora: ["src/**", "prototype/jornada/**", "prototype/lab/**", "tests/**"]
pronto: ["npm run check verde", "g1-b, g2-a e g3-b (escolha do usuário) em WebP como g1, g2 e g3, sem os SVGs", "PC: a arte aparece atrás da placa e do baú, e a placa continua legível", "celular sem mudança (degradê com o tom do estágio, sem imagem)", "conferido no UI Lab a 390, 1280 e 1920 px"]
agente: claude
superficie: ["run-campanha"]
---

# Ilustrações dos estágios da Campanha

## Pedido
O usuário não gostou das artes genéricas em SVG e pediu imagens reais. O Codex gerou três opções por estágio, e o usuário escolheu ("Usa g1-b, g2-a, g3-b").

## Plano
1. Converter as três escolhidas para WebP (1536 × 1024, o tamanho em que o Codex as gera) e apagar os SVGs.
2. Pôr o foco de cada uma no `SCENE_ART` e afrouxar o escurecimento, calibrado para os provisórios.
3. Fotos no UI Lab, docs e fragmento.

## Fora do escopo
- Imagem no celular; fundos da luta, da mesa e da História.

## Achados
