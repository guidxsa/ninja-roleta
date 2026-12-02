---
objetivo: Acabar com as quatro dificuldades em todo o código e em todos os modos. No lugar delas, os dois caminhos, Aventureiro (meta 75) e Ninja Experiente (meta 50), no jogo, na simulação, na guarda da meta, nas conquistas e nas telas, com os cards de cada modo escolhendo o caminho.
escopo: ["src/**", "scripts/sim-origens.ts", "scripts/sim-jornada.ts", "scripts/sim-classico.ts", "scripts/simulate.ts", "scripts/check-meta.ts", "prototype/roleta/**", "prototype/jornada/**", "prototype/gate.ts", "prototype/registry.ts", "prototype/jornadaHost.ts", "prototype/achievementIcons.ts", "prototype/lab/**", "tests/**", "AGENTS.md", "docs/base/**", "docs/roleta/**", "docs/jornada/**", "docs/reserva/**", "docs/balanceamento/**", "docs/ui-lab/**", "docs/README.md", "docs/tarefas/arcade-lobby.md", "changelog.d/harness-dificuldade.md", "docs/tarefas/harness-dificuldade.md"]
fora: ["prototype/styles/**", "prototype/art.ts", "public/**", "docs/visual.md", ".github/**", "CLAUDE.md"]
pronto: ["npm run check verde", "npm run check:meta verde com as metas novas (Aventureiro 75, Ninja Experiente 50)", "tabela de antes e depois da calibração aprovada pelo usuário antes do push", "nenhum Fácil, Médio, Difícil ou Hardcore no código, nos dados, nos textos e nos docs fora do registro (o tipo tem só os dois caminhos)", "nenhuma tela com seletor de dificuldade", "Arcade: Girar a origem começa o Aventureiro e Seis lutas por ciclo o Ninja Experiente; Campanha: Escolher a classe é o Aventureiro e Classe aleatória o Ninja Experiente; História sempre Aventureiro"]
agente: claude
aprovado: 2026-11-28
---

# Aventureiro e Ninja Experiente

## Pedido
PR 2 do redesenho da dificuldade ([decisões](../decisoes.md), item 53). O usuário decidiu, em 28/11/2026, trocar Fácil, Médio, Difícil e Hardcore por dois caminhos: Aventureiro (casual, meta 75) e Ninja Experiente (competitivo, meta 50). Pediu que a parte funcional dos cards entre aqui ("Sim, no PR 2"). Sobre a primeira versão deste contrato, que mantinha os quatro níveis por dentro, ele disse: "Eu realmente quero reformular e acabar com essa divisão em todos os modos". É tarefa de processo porque muda a meta no `AGENTS.md` e a guarda `scripts/check-meta.ts`.

## Contexto
- `Difficulty` vem das chaves de `balance.difficulty.multipliers` (`src/core/difficulty.ts`). As quatro dificuldades mexem nos vilões (multiplicadores, revives do Orochimaru, passivas do Hardcore), na força da Jornada por modo, na Vontade do Fogo, na recuperação depois da vitória, nas conquistas e nas liberações. São cerca de 60 arquivos.
- Hoje o infinito do Arcade e o da Campanha só existem no Hardcore (`canContinueRoleta`, `canContinueCycle`). A escala do infinito por ciclo é própria (`infinite.perCycle`, `infinite.enemyCycleMult`) e não depende do Hardcore.
- O clássico (`sim:classico`, `docs/reserva/`) usa a mesma `Difficulty`. Ele não pode ser apagado (AGENTS.md), então passa a ter os dois caminhos também.
- Conquistas por dificuldade: `noFear` (vencer no Difícil ou Hardcore), `legend` e `hokage` (Hardcore), `j_canonHard` (História no Difícil, abre o Hardcore da Jornada), `j_canonHardcore`, e as liberações do Uchiha e do Hyuuga ("fora do Fácil").

## Plano
1. **Tipo e dados.** `Difficulty` passa a ter só `adventurer` e `expert`. Toda tabela por dificuldade (`balance`, Arcade, Jornada e clássico) fica com duas colunas. O primeiro passo copia os números de hoje: o Aventureiro recebe os do Fácil e o Ninja Experiente os do Difícil, para o jogo se comportar igual antes da calibração. As colunas do Médio e do Hardcore saem.
2. **Passivas do Hardcore** (`hardcorePassive`) deixam de valer por dificuldade e não entram em nenhum caminho. Os textos ficam nos dados, sem uso, como candidatos a modificador por ciclo (PR 6). Se o usuário preferir, saem de vez.
3. **Telas.** Sai o seletor de dificuldade do lobby do Arcade e das telas da História e da Campanha. A escolha sai do `proto_settings_v1`.
   - Arcade: o card Girar a origem começa o Aventureiro, e o Seis lutas por ciclo, o Ninja Experiente.
   - História: sempre Aventureiro.
   - Campanha: Escolher a classe é o Aventureiro; Classe aleatória é o Ninja Experiente e continua sorteando a classe (entre as liberadas) e o elemento, com a relíquia extra.
   - Os textos dos cards e da ficha mudam o mínimo para dizer o caminho; o acabamento visual é do PR 5, do Codex.
   - O Registro, o histórico e o desempenho do lobby contam por caminho.
4. **Conquistas e liberações** (absorve o antigo PR 4, menos o cadeado):
   - Uchiha e Hyuuga liberam ao vencer no Aventureiro (sai o "fora do Fácil").
   - `noFear` passa a vencer no Ninja Experiente.
   - `legend`, `hokage` e `j_canonHardcore` passam a pedir um avanço além do fim original no Ninja Experiente (o ciclo 2). Ficam inalcançáveis até o PR 3 trazer o "continuar?".
   - Saem `j_canonHard` e a trava do Hardcore da Jornada.
5. **Simulação e guarda.**
   - `sim-origens`, `sim-jornada` e `sim-classico` medem os dois caminhos: Arcade, cada origem nos dois; Jornada, `canon` no Aventureiro, cada classe escolhida (sem a relíquia) no Aventureiro e cada classe sorteada (com a relíquia) no Ninja Experiente.
   - `check-meta.ts`: `META` passa a `{ adventurer: 0.75, expert: 0.5 }`, com as células de cada grupo; o `tests/checkMeta.test.ts` acompanha.
6. **Calibração.** Com o passo 1 pronto, medir de novo (300 runs, seed 2) e propor ao usuário até três alavancas por modo, com a tabela de antes e depois (skill `auditar-balanceamento`). **Nenhum número de balanceamento muda antes do aval dele**, e o PR só sobe depois disso.
7. **Testes** do caminho de cada card, da História sempre no Aventureiro, da Classe aleatória no Ninja Experiente e das conquistas novas; os testes atuais ajustados aos dois caminhos.
8. **Docs.**
   - `AGENTS.md`: a meta nova e a chave do save (issue #128).
   - Os docs de dificuldade (`docs/base/`, `docs/roleta/`, `docs/jornada/`, `docs/reserva/`), o benchmark e o inventário do UI Lab.
   - Item 53 do `decisoes.md` com a ordem nova dos PRs.
   - Fragmento `changelog.d/harness-dificuldade.md`.
   - A memória do Claude com a meta nova.

## Linha de base (28/11/2026, 300 runs, seed 2, staging com o save por modo)

Vitória até o fim original nas dificuldades de hoje. As colunas em negrito são as que o passo 1 copia para os caminhos.

| Grupo | **Fácil** (vira Aventureiro, meta 75) | Médio | **Difícil** (vira Ninja Experiente, meta 50) | Hardcore |
|---|---|---|---|---|
| Arcade, 8 origens | 87 a 95 | 60 a 75 | 34 a 47 | 13 a 23 |
| História | 91 | 62 | 43 | 14 |
| Campanha, 4 classes | 90 a 99 | 64 a 74 | 35 a 39 | 12 a 19 |

O Aventureiro precisa cair uns 15 pontos, e o Ninja Experiente subir uns 10 a 15. As duas metas ficam entre níveis que existem hoje (75 entre Fácil e Médio, 50 entre Médio e Difícil). O ponto de partida natural da calibração é levar cada número para perto do meio do caminho até o Médio de hoje, e medir. Na Campanha, os números de hoje medem a classe com a relíquia, e o Aventureiro passa a medir a classe escolhida sem ela.

## Fora do escopo
- O "continuar?" e o infinito do Ninja Experiente (PR 3). Até lá, o Ninja Experiente termina no fim original, e o infinito some do jogo.
- O cadeado do Ninja Experiente, que só libera depois de vencer o Aventureiro do mesmo modo (vira um PR pequeno depois do PR 3). Até lá, o Ninja Experiente fica aberto desde o início no staging.
- O visual dos cards, do lugar do seletor e do botão Voltar (PR 5, Codex), e o `docs/visual.md`.
- Os modificadores por ciclo (PR 6).
- Saves, perfis e históricos antigos: o usuário não tem base de jogadores. Um registro antigo com dificuldade que não existe mais é lido como Aventureiro ou descartado, o que for mais simples.

## Decisões para o usuário
- **Ids internos**: `adventurer` e `expert`.
- **Passivas do Hardcore**: guardadas nos dados, sem uso, para o PR 6. A outra opção é apagar.
- **Conquistas `legend`, `hokage` e `j_canonHardcore`**: passam ao ciclo 2 do Ninja Experiente, em vez de sair.
- **Calibração**: a tabela chega antes do push. Até o aval, o `check:meta` fica vermelho na máquina e o PR não sobe.
- **Relíquia da Classe aleatória**: continua (item 51) e entra na calibração do Ninja Experiente.

## Achados
- **Escopo ampliado depois da aprovação**: `prototype/achievementIcons.ts` (os ícones de `j_canonHard` e `j_canonHardcore`, que saíram) `docs/README.md` (o índice dizia "dificuldade") e `docs/tarefas/arcade-lobby.md` (quatro links para as seções que viraram Caminhos). A aprovação precisa ser refeita.
- **`j_canonHardcore` saiu, em vez de passar ao ciclo 2**: a História não tem Ninja Experiente nem infinito, e na Campanha o ciclo 2 já é a conquista `j_cycle2`. `legend` e `hokage` (Arcade) passaram ao ciclo 2 do Ninja Experiente, como no contrato.
- **Docs que ficaram como histórico**: `docs/balanceamento/diagnostico.md`, `diagnostico-2.md`, as tabelas antigas do `benchmark.md` (com uma nota) e `docs/jornada/proposta-minijogos.md` (registro do design) descrevem medidas e decisões de antes, com os nomes dos quatro níveis.
- **`docs/visual.md`** (fora do escopo, do Codex) ainda descreve o pergaminho da Dificuldade do lobby do Arcade. Vai para o PR 5 (visual) e entra na issue #128.
