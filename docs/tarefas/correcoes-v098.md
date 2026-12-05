---
objetivo: Corrigir os quatro problemas que a revisão de IA da v0.98.0 achou e que quem joga nota. O Espólio passa a mostrar o XP da luta; o relatório de missão mostra a ficha certa de cada luta; a Ficha do ninja vira de página arrastando no celular; e a música tenta de novo depois de uma falha de rede.
escopo: ["prototype/roleta/run.ts", "prototype/roleta/screens/rewards.ts", "prototype/roleta/screens/end.ts", "prototype/roleta/common.ts", "prototype/styles/shinobi/arcade-piloto.css", "prototype/audio.ts", "prototype/lab/**", "src/data/strings/roleta.ts", "tests/**", "docs/visual/run-arcade.md", "docs/tarefas/correcoes-v098.md"]
fora: ["src/core/**", "src/data/balance*", "public/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "o Espólio mostra o XP da luta como primeira linha", "o quadro de uma luta anterior no relatório usa a categoria daquela etapa", "o arraste horizontal vira a página da Ficha num celular com toque", "depois de uma falha no download da música, o próximo toque tenta de novo"]
agente: claude
aprovado: 2026-12-05
---

# Correções da revisão de IA da v0.98.0

## Pedido
Depois da revisão de IA do lote da v0.98.0 (comentário no PR #173): "Corrige os quatro". São os quatro achados P2 que afetam quem joga. Os outros dois (música abrindo o `prototipo.html` direto do disco e a arte escondida do painel baixada à toa) viram issues.

## Plano
1. **Espólio** (`run.ts`, `rewards.ts`): `spoilsScreen` recebe o XP da luta (`outcome.xp`) e o mostra na primeira linha, separado do XP que substitui a relíquia em falta.
2. **Relatório** (`end.ts`): a ficha do vilão do quadro usa `step: i`, a categoria da etapa aberta.
3. **Ficha no celular** (`common.ts`, `arcade-piloto.css`): `touch-action: pan-y pinch-zoom` na página da Ficha e o arraste pendente cancelado no `pointercancel`.
4. **Música** (`audio.ts`): se o download falhar, a marca de "tocando" sai, e o próximo toque tenta de novo, como já diz `docs/base/plataforma.md`.

## Fora do escopo
- A música com o arquivo aberto do disco e a arte do painel baixada em dobro (issues à parte).

## Achados
