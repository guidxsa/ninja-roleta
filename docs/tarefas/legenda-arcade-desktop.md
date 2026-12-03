---
objetivo: Corrigir o mapa do Arcade no desktop, que a legenda do anel (tarefa legenda-arcade) quebrou.
escopo: ["prototype/styles/shinobi/arcade-piloto.css", "docs/visual/run-arcade.md", "docs/tarefas/legenda-arcade-desktop.md"]
fora: ["prototype/roleta/**", "src/**", "tests/**"]
pronto: ["npm run check verde", "mapa do desktop (1024, 1366, 1440 e 1920 px) com a ficha do ninja na largura certa, o anel inteiro e a legenda embaixo da coluna do palco", "anel sem invadir as etapas nem a categoria a 800 px de altura", "celular sem mudança"]
agente: claude
superficie: ["run-arcade"]
---

# Legenda do anel: correção do mapa no desktop

## Pedido
Achado na gameplay simulada que o usuário pediu ("voce consegue simular uma gameplay? como se tivesse que apertar os botoes mesmo"): no desktop, o mapa do Arcade aparece com a ficha do ninja espremida, o anel encolhido e a legenda solta no canto de baixo.

## Causa
A tarefa legenda-arcade pôs a legenda na área `key` de uma grade do `.rmap` que é sobrescrita mais abaixo no `arcade-piloto.css` (a grade de duas colunas, ninja e palco, dentro do último `@media (min-width: 1024px)`). Essa grade não tem a área `key`, então o navegador criou colunas implícitas para ela e espremeu as outras.

## Plano
1. A grade final do mapa no desktop ganha a faixa `'ninja key' auto` antes do respiro do pé.
2. O anel do mapa no desktop desconta a altura da legenda (`--pilot-size`), para não invadir as etapas e a categoria em telas de 800 px de altura.
3. `docs/visual/run-arcade.md`: uma frase sobre o anel encolher para a legenda caber.

## Fora do escopo
- O celular (a regra só vale a partir de 1024 px).
- Acabamento visual da legenda (área do Codex).

## Achados
- No desktop a 1366 × 800, a ficha do vilão com passiva (mais alta) põe o retrato por cima do nome e dos primeiros números. Com o vilão sem passiva não acontece. Parece anterior a esta tarefa; não corrigido aqui.
