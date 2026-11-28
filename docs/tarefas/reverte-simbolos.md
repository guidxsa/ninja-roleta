---
objetivo: Tirar do staging os brasões das origens (PR #123) para a v0.97.0 sair sem eles, guardando o trabalho para voltar depois.
escopo: ["prototype/art.ts", "prototype/lineageEmblems.ts", "prototype/lab/**", "prototype/styles/components.css", "prototype/styles/shinobi/sorteios.css", "docs/visual.md", "changelog.d/simbolos-origens.md", "docs/tarefas/reverte-simbolos.md"]
fora: ["src/**", "prototype/roleta/**", "prototype/jornada/**", "public/img/**", "tests/**", "docs/tarefas/simbolos-origens.md"]
pronto: ["npm run check verde", "o diff do código é o inverso exato do merge 5f15107", "decisoes.md item 48 e registro.md dizem onde está o trabalho e como ele volta"]
agente: claude
---

# Brasões fora da v0.97.0

## Pedido
Em 28/11/2026, o usuário disse que vai revisar os ícones das origens pessoalmente, junto com uma revisão visual do layout de cada modo, e que quer "publicar a 0.97 com essas coisas separadas (ícones do arcade)". Na pergunta seguinte, ele escolheu reverter os brasões no staging.

## Contexto
Os brasões entraram no staging pelo PR #123 (merge `5f15107`), depois da preparação da v0.97.0. O staging vai inteiro para o `master`, então a única forma de publicar sem eles é revertê-los no staging. Depois do #123, só o PR #124 mexeu num dos mesmos arquivos (`docs/visual.md`, em outra seção), e a reversão aplica sem conflito.

## Plano
1. `git revert -m 1 5f15107` no código, no UI Lab, nos estilos, no `docs/visual.md` e no fragmento `changelog.d/simbolos-origens.md`.
2. Manter o contrato `docs/tarefas/simbolos-origens.md` e a entrada do `docs/registro.md` como registro da decisão.
3. `docs/decisoes.md`, item 48: os brasões esperam a revisão do usuário, com o merge de onde voltam. `docs/registro.md`: entrada curta da reversão.

## Fora do escopo
- Mudar qualquer desenho dos símbolos antigos ou dos brasões.
- A revisão visual de cada modo, que o usuário vai organizar depois.
- Preparar a release v0.97.0, que vem depois deste PR entrar no staging.

## Decisões para o usuário
- Nenhuma: a reversão foi escolhida por ele.

## Achados
- Nenhum.
