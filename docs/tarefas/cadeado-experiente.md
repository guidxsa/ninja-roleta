---
objetivo: O Ninja Experiente de cada modo só libera depois de vencer o Aventureiro desse mesmo modo. Até lá, o card dele aparece travado, com o motivo na dica.
escopo: ["src/state/**", "src/data/strings/**", "prototype/modeCard.ts", "prototype/roleta/**", "prototype/jornada/index.ts", "prototype/jornadaHost.ts", "prototype/jornada/host.ts", "prototype/lab/**", "tests/**", "docs/roleta/**", "docs/jornada/**", "docs/base/perfil.md", "docs/ui-lab/**", "changelog.d/cadeado-experiente.md", "docs/tarefas/cadeado-experiente.md"]
fora: ["src/core/**", "src/data/**/balance*", "scripts/**", "AGENTS.md", "prototype/styles/**", "public/**", "docs/visual.md"]
pronto: ["npm run check verde", "teste: o Arcade libera o Ninja Experiente com uma vitória no Aventureiro do Arcade, e a Campanha com uma vitória no Aventureiro da Campanha; um modo não libera o outro", "teste: a liberação fica no perfil mesmo depois que a vitória sai do histórico", "no navegador: perfil vazio mostra o card do Ninja Experiente travado no Arcade e na Campanha; depois da vitória, aberto"]
agente: claude
aprovado: 2026-11-28
---

# Cadeado do Ninja Experiente

## Pedido
PR 4 do redesenho da dificuldade ([decisões](../decisoes.md), item 53). O usuário decidiu, em 28/11/2026: "O jogador precisa vencer o modo casual para liberar o competitivo", com a liberação **por modo** ("Vínculos por modos"). A História não tem Ninja Experiente.

## Contexto
- O Ninja Experiente é o card `cycle` do lobby do Arcade e o card `random` (Classe aleatória) da Campanha (`balance.difficulty.cards`). Hoje os dois ficam abertos desde o início.
- O histórico tem só as últimas runs: `runs_v1` no Arcade, com `difficulty` e `status`; `jornada_runs_v1` na Jornada, com `mode` e `difficulty`. A liberação precisa ficar no perfil, como a antiga do Hardcore, para não sumir quando a vitória sai do histórico.
- Os cards são do `modeCard` (`prototype/modeCard.ts`). O `choose()` já ignora botões com `aria-disabled="true"`, e a dica sai pelo `tip()`.

## Plano
1. **Perfil** (`src/state/profile.ts`): o campo `expertUnlocked` com `roleta` e `path`, mais uma função pura que liga o modo quando há uma vitória no Aventureiro dele, no histórico ou na run que acabou de terminar. Sem a vitória, devolve o mesmo perfil.
2. **Quando grava:** no fim de uma run vencida no Aventureiro (Arcade, em `prototype/roleta`; Campanha, no `recordJornada` do host) e, ao abrir o lobby e a tela da Campanha, a partir do histórico.
3. **Card travado:** o `modeCard` ganha um campo opcional de trava, com `aria-disabled`, o ícone de cadeado no botão e o motivo na dica. Exemplo: "Vença o Arcade como Aventureiro para liberar". Os ids e as classes continuam os mesmos.
4. **Telas:** o lobby do Arcade trava o card `cycle`, e a Campanha trava o card `random`, enquanto o modo não foi liberado.
5. **UI Lab:** o perfil vazio mostra os cards travados, e os perfis médio e completo, abertos.
6. **Testes:** a liberação por modo, a vitória no Ninja Experiente que não libera nada, um modo que não libera o outro e a liberação que fica no perfil.
7. **Docs e changelog:** `docs/roleta/run.md`, `docs/jornada/run.md`, `docs/base/perfil.md`, o inventário do UI Lab e o fragmento `changelog.d/cadeado-experiente.md`.

## Fora do escopo
- O visual do card travado além do cadeado e da dica (PR 5, Codex).
- Os modificadores por ciclo (PR 6).
- Qualquer número de balanceamento.

## Decisões para o usuário
- **Quem já tem uma vitória no Aventureiro no histórico** libera na hora, sem precisar vencer de novo.
- **Texto da dica:** "Vença o Arcade como Aventureiro para liberar" e "Vença a Campanha como Aventureiro para liberar".

## Achados
- Nenhum ainda.
