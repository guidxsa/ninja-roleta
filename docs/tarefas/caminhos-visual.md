---
objetivo: Dar acabamento visual aos dois caminhos (Aventureiro e Ninja Experiente) nas telas do Arcade, da História e da Campanha. Inclui o card travado, a coluna que ficou sem o seletor de dificuldade, o botão Voltar no lugar tradicional do PC, a pergunta de continuar e a etiqueta de infinito.
escopo: ["prototype/styles/**", "prototype/lab/**", "docs/visual.md", "docs/ui-lab/**", "changelog.d/caminhos-visual.md", "docs/tarefas/caminhos-visual.md"]
fora: ["src/**", "prototype/*.ts", "prototype/roleta/**", "prototype/jornada/**", "tests/**", "scripts/**", "AGENTS.md", "public/**"]
pronto: ["npm run check verde", "fotos do UI Lab (skill revisar-visual) em 390 e 1280 px, nos temas Sumi e Pergaminho, dos cenários do briefing, antes e depois", "ids, data-* e classes da lista do briefing sem mudança", "docs/visual.md descreve as telas como ficaram"]
agente: codex
aprovado: 2026-11-28
---

# Visual dos dois caminhos

## Pedido
PR 5 do redesenho da dificuldade ([decisões](../decisoes.md), item 53). Os PRs 1 a 4 (#129 a #132, já no staging) trocaram as quatro dificuldades pelos dois caminhos, ligaram o infinito no Ninja Experiente e travaram o Ninja Experiente até a vitória no Aventureiro. A tela ficou funcional, mas crua: o acabamento foi deixado para o Codex. O usuário também apontou que "o botão de retornar em todas as telas no PC está em uma posição não tradicional": hoje ele fica na coluna da direita, pequeno, abaixo de onde ficava a dificuldade.

## Contexto
- **Arcade** (`prototype/roleta/screens/lobby.ts`, `prototype/styles/roleta-lobby.css`):
  - os dois cards são os caminhos: `spin` é o Aventureiro e `cycle` o Ninja Experiente;
  - a coluna (`.gate-aside`) ficou só com o Voltar (`.jstart-back`);
  - cada card mostra no texto o desempenho naquele caminho.
- **Campanha** (`pathSetupScreen` em `prototype/jornada/index.ts`):
  - `pick` (Escolher a classe) é o Aventureiro e `random` (Classe aleatória) é o Ninja Experiente;
  - a coluna tem o progresso da run salva, o recorde, as conquistas recentes e o Voltar.
- **História** (`campaignScreen`): sempre Aventureiro, sem seletor. A coluna tem o progresso, as conquistas recentes e o Voltar.
- **Card travado:** o `modeCard` (`prototype/modeCard.ts`) marca `aria-disabled="true"`, põe o ícone de cadeado no botão (`.mode-cta`) e o motivo no `tip`. Hoje o card travado não fica esmaecido nem perde o hover.
- **Vitória do Ninja Experiente:**
  - no Arcade (`prototype/roleta/screens/end.ts`) e na Campanha (`endScreen`), há um parágrafo novo com a pergunta de continuar, ao lado de "Seguir para o ciclo 2";
  - no Registro, a run que passou do fim original ganha o chip `.chip.jcycle` com "Infinito · ciclo N".
- **Sobras do seletor:** `.difficulty-box`, `.segmented` e `[data-diff]` saíram das três telas. A regra `.jother-saved` (`prototype/styles/shinobi/jornada-modos.css`) também ficou sem uso (issue #128).

## Plano
Seguir a skill `revisar-visual` e o Impeccable, com a direção de `docs/visual.md`.

## Briefing visual
**Telas e cenários do UI Lab para conferir** (390 × 844 e 1280 × 800, Sumi e Pergaminho):
- `roleta.lobby`: perfil vazio, Ninja Experiente travado.
- `roleta.lobby:mid` e `roleta.lobby:full`: liberado, com desempenho nos cards.
- `jornada.path.setup`: Classe aleatória travada.
- `jornada.path.setup:saved` e `jornada.path.setup:full`.
- `jornada.story.pick` e `jornada.story.pick:saved`.
- `roleta.end:victory`: Aventureiro, sem infinito. `roleta.end:victory-expert`: com a pergunta e "Seguir".
- `jornada.end:path-victory-expert`.
- `meta.registry.history:open`: chip de infinito.

**O que melhorar e por quê:**
1. **Os dois caminhos lado a lado.** Os cards do Aventureiro e do Ninja Experiente precisam se diferenciar à primeira vista: um selo, um ornamento ou o tom. O Ninja Experiente puxa para o `--accent` (perigo e chefe, docs/visual.md). Só com tokens; cor solta só em arte.
2. **Card travado** (`.mode-card[aria-disabled="true"]`): esmaecido, sem hover nem a animação de chamada, com o cadeado legível nos dois temas. A dica precisa continuar abrindo ao tocar ou passar o mouse.
3. **Coluna sem o seletor.** No Arcade, a coluna ficou com um botão só: recompor (os cards ou o painel ganham a largura, ou a coluna ganha outra função visual). Na História e na Campanha, conferir o equilíbrio da coluna sem o pergaminho da dificuldade.
4. **Voltar no PC.** Levar o Voltar das telas de modo (Arcade, História e Campanha) para o alto à esquerda, alinhado ao letreiro, como seta com o rótulo. No celular pode ficar onde está, se fizer sentido na pilha.
   - Se a mudança só sair mexendo no HTML do TS, **não mexa**: descreva no resumo o que precisa mudar, que o Claude faz depois.
   - Conferir também o Voltar das outras telas do PC (`prototype/roleta/screens/event.ts` usa `data-choice="back"`) e listar no resumo o que estiver fora do padrão.
5. **Pergunta de continuar.** O parágrafo da vitória do Ninja Experiente precisa ler como uma escolha, junto dos botões, sem competir com o título.
6. **Chip de infinito** (`.chip.jcycle`) no Registro: legível ao lado do chip do caminho e do resultado.
7. **Sobras:** apagar o CSS do seletor e o `.jother-saved` que nenhuma tela usa mais, conferindo com busca no `prototype/` antes de apagar.
8. **Docs:** atualizar o `docs/visual.md` (o "Lobby do Arcade" ainda descreve o pergaminho da Dificuldade em 2 × 2) e o inventário do UI Lab, se as composições mudarem.

**Não mudam (contrato com o TS):**
- os `data-choice`: `spin`, `cycle`, `pick`, `random`, `back`, `continue`, `new`, `ok`, e os ids das perspectivas `naruto` e `sasuke`;
- as classes `.mode-card`, `.mode-cta`, `.gate-aside`, `.gate-modes`, `.jstart-back`, `.sticky-cta`, `.primary`, `.chip`, `.jcycle`, `.jrecord`, `.rlobby`, `.jcamp`, `.jstory`, `.jhub`;
- o atributo `aria-disabled` e o `tip` do card travado.

## Fora do escopo
- Lógica, textos e HTML dos TS (`src/**`, `prototype/**/*.ts`). Precisou mudar um texto ou o HTML: descreva no resumo.
- Os brasões das origens: o usuário vai revisar pessoalmente.
- A revisão visual completa de cada modo, que o usuário vai organizar depois.
- Os modificadores por ciclo (PR 6).

## Decisões para o usuário
- Nenhuma de saída. O que o Codex decidir sobre a forma dos selos e da coluna vai no resumo, com as fotos.

## Achados
- Nenhum ainda.
