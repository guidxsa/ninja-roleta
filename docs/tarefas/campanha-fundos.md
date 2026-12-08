---
objetivo: Fundos dos estágios da Campanha que não brigam com a placa de chumbo. No PC, a arte do estágio atrás das paradas, do baú e do fim da run fica escurecida por igual. No celular, essas telas ganham um fundo discreto com o tom do estágio, sem imagem.
escopo: ["prototype/jornada/index.ts", "prototype/styles/jornada-run.css", "prototype/styles/jornada-scene.css", "docs/visual/run-campanha.md", "docs/registro.md", "docs/tarefas/campanha-fundos.md", "changelog.d/campanha-fundos.md"]
fora: ["src/**", "public/img/**", "prototype/jornada/battle.ts", "prototype/jornada/mapTable.ts", "prototype/lab/**", "tests/**"]
pronto: ["npm run check verde", "PC: a arte do estágio da Campanha atrás da placa e do baú escurecida por igual (brilho perto de 40%, menos saturação) e com a vinheta em chumbo; o g1 claro deixa de brigar com a placa", "celular (até 899 px ou altura baixa): as telas com a placa e o baú da Campanha têm um degradê discreto com o tom do estágio (g1 âmbar, g2 vermelho, g3 roxo) e o grão do chumbo, sem imagem", "História sem mudança (paradas com arte do arco seguem como estão)", "texto da placa com contraste AA; sem rolagem horizontal a 360 px", "conferido no UI Lab a 360, 390, 1280 e 1920 px nos três estágios", "seção Paradas de docs/visual/run-campanha.md atualizada"]
agente: claude
superficie: ["run-campanha"]
aprovado: 2026-12-08
---

# Fundos dos estágios da Campanha

## Pedido
Depois da análise dos fundos sem ilustração (os provisórios `g1`, `g2` e `g3`), o usuário aprovou ("Sim, aplica") as duas mudanças de CSS: escurecer a arte do estágio por igual atrás das placas no PC e dar ao celular um fundo com o tom do estágio. As ilustrações novas ficam para outra tarefa.

## Contexto
- `docs/visual/run-campanha.md`, seção Paradas, já pede a arte do estágio "escurecida"; hoje a arte (`.jstage-arc`) não tem filtro, só a vinheta do centro. O desenho de reserva (`.jscene`) tem opacidade 0,5.
- O `g1` é claro e quente (bege e laranja) e lembra o papel que a identidade em chumbo tirou (item 56 de `docs/decisoes.md`).
- No celular, o `.jstage-bg` não aparece, e a placa fica sobre o grafite liso.

## Plano
1. `stageBg()` marca a figura da Campanha com `jstage-campaign` e o estágio (`data-stage`), sem mudar a da História.
2. CSS: filtro na arte da Campanha no PC; no celular, o tom do estágio no fundo da página por `:has()`.
3. Fotos, contrato visual, registro e fragmento.

## Fora do escopo
- Ilustrações novas para `g1`, `g2` e `g3`.
- Os fundos da luta, da mesa e da História.

## Decisões para o usuário
- Os tons de cada estágio no celular (âmbar, vermelho e roxo) saem dos desenhos provisórios; com as ilustrações novas, podem mudar.

## Achados
