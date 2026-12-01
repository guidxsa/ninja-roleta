---
objetivo: Segunda rodada do piloto do Arcade - a roda sempre centralizada, maior e com ícones e legenda lateral, saindo da tela quando chega uma informação nova; os avisos de nível e de ciclo na linguagem do piloto; melhor uso da tela no PC; e detalhes que se abrem ao lado do item, como uma ramificação.
escopo: ["prototype/roleta/common.ts", "prototype/roleta/screens/event.ts", "prototype/roleta/screens/map.ts", "prototype/roleta/screens/origin.ts", "prototype/roleta/screens/rewards.ts", "prototype/wheel.ts", "prototype/wheelLabel.ts", "prototype/tooltip.ts", "prototype/art.ts", "prototype/styles/**", "docs/visual/run-arcade.md", "docs/visual/componentes/roleta.md", "docs/tarefas/arcade-ramos.md", "changelog.d/arcade-ramos.md"]
fora: ["src/**", "prototype/roleta/screens/battle.ts", "prototype/roleta/screens/end.ts", "prototype/roleta/screens/lobby.ts", "prototype/jornada/**", "prototype/lab/**", "scripts/**", "tests/**", "docs/visual.md", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (roleta.map, roleta.map:boss, roleta.event.akatsuki, roleta.event.training, roleta.event.item, roleta.event.summon, roleta.event.jokenpo, roleta.origin, roleta.origin:expert, roleta.levelup, roleta.upgrade, roleta.notice) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, antes e depois do resultado, sem rolagem horizontal nem erro no console", "a roda nunca fica ao lado de um painel de conteúdo: está no centro ou fora da tela", "com o resultado, a roda sai e o resultado ocupa o centro; com menos movimento ou no modo instantâneo, a troca é direta", "no PC (1280 e 1440 px), a roda e o anel ocupam a altura útil da tela, sem faixas vazias grandes dos lados", "cada fatia com ícone, e a legenda lateral com ícone, nome e chance", "relíquia, baú, fim da run e luta seguem como estão", "a ramificação abre no mouse, no toque e no foco do teclado, fecha com Esc e é lida pelo leitor de tela", "as outras telas do jogo seguem com a dica de hoje", "texto com contraste AA", "a luta do Arcade não muda"]
agente: codex
superficie: ["run-arcade", "componentes/roleta"]
aprovado: 2026-12-01
---

# Piloto do Arcade, 2ª rodada: roda sozinha e detalhes em ramificação

## Pedido
Depois do piloto (#160), o usuário disse: "não gosto dessa coisa da roleta sendo colocada ao lado para complementar a tela com o conteúdo na direita. Deixe a roleta centralizada e, em caso de uma nova informação, remova a roleta da tela. Esse conceito minimalista em torno da roleta eu achei bacana, mas parece um pouco confuso em alguns aspectos. Uma coisa que eu acharia legal é que ao passar o mouse/touch em cima de um determinado tópico, ele expandisse lateralmente como uma ramificação, um detalhamento."

Na mesma conversa, depois de ver o piloto no UI Lab: "os avisos de nível novo e fim de ciclo estão completamente fora do padrão também. Tente usar mais ícones nas roletas e os indicar como uma legenda ao lado. Tente usar com maior proveito a dimensão da tela, principalmente no modo de PC."

## Contexto
- O piloto (#160) pôs a roda no centro do anel das seis lutas, com a legenda ao lado e o resultado embaixo; a roda continua na tela com o resultado. A linguagem (chumbo, dourado, vermelho, sem papel claro) foi aprovada como direção (`docs/decisoes.md`, item 56).
- Os detalhes de hoje (passiva, relíquias, técnicas, estações) abrem na dica comum (`tip()` em `prototype/tooltip.ts`), um balão solto sobre a tela.
- Pontos que parecem confusos em volta da roda: as estações do anel só com ícone e número, sem dizer o que são; os marcadores de dado soltos entre as estações; o motivo de fundo (o quadrado girado, os traços grandes) competindo com a roda; a legenda num painel separado ao lado.

## Plano
1. **A roda sozinha no centro** (evento pré-luta e origem):
   - a roda fica sempre no centro da tela, sem nenhum painel de conteúdo ao lado;
   - **ícones nas fatias**: cada fatia ganha o ícone do que representa (do `ICONS` em `prototype/art.ts`: dado, kunai, pergaminho, invocação, olho, punho, elemento, relíquia...; crie os que faltarem no mesmo traço 24×24 em `currentColor`). O nome continua na fatia quando cabe;
   - **legenda lateral**: ao lado da roda, uma legenda com ícone, nome e chance de cada fatia, na mesma ordem e cor das fatias. Ela é parte da roda (não um painel de conteúdo): a roda continua no centro da tela, e no PC a legenda ocupa a lateral livre. No celular, a legenda desce para baixo da roda;
   - **quando chega uma informação nova** (o resultado do evento, a escolha do jokenpô, o fim das roletas da origem), a roda sai da tela e a informação ocupa o centro, no mesmo lugar, com as ações embaixo. A saída é curta (por token de duração) e vira troca direta com menos movimento ou no modo instantâneo;
   - roletas seguidas (a do evento e a sub-roleta, as roletas da origem) entram uma de cada vez no centro; a anterior sai antes;
   - o resultado mostra o que saiu (a fatia vencedora, com nome e cor) junto do que mudou, para quem não viu o giro.
2. **Avisos de nível e de ciclo** (`levelUps`, `upgradeScreen` e `noticeScreen` em `prototype/roleta/screens/rewards.ts`; cenários `roleta.levelup`, `roleta.upgrade`, `roleta.notice`): saem da linguagem antiga (mancha marrom, carimbo solto no palco, cartão de laca ao lado) e entram na do piloto, com a barra de run no alto. O aviso ocupa o centro da tela, sozinho, como a informação nova que substitui a roda: o carimbo (昇, 道) grande no alto, o título, o que mudou (HP, chakra, técnicas, o multiplicador do ciclo) em linhas com ícone, e a ação embaixo. No aviso de ciclo, o anel das seis lutas aparece reiniciado. Na melhoria de técnica, as técnicas para escolher em cards estilizados no centro.
3. **Aproveitar a tela no PC** (a partir de 1024 px, mais a partir de 1280):
   - a roda e o anel crescem até a altura útil (entre a barra de run e o rodapé), com `clamp` pela menor dimensão, sem rolagem;
   - a largura sobrando vai para a legenda lateral e, no mapa, para a ramificação e o vilão; nada de faixas vazias grandes dos lados nem de conteúdo espremido numa coluna central estreita;
   - no monitor grande, a mesma composição escala pela unidade da interface (`--ui-unit`).
4. **Menos ruído em volta da roda**:
   - as estações do anel ganham um rótulo curto (a categoria: Genin, Chunin, Jounin, Chefe) e o estado por cor (vencida, atual, por vir);
   - os marcadores de dado entre as estações saem; o evento pré-luta vira uma marca na própria estação;
   - o motivo de fundo fica mais discreto (menos contraste, menor) ou só nas bordas, para a roda ser o único foco.
5. **Detalhe em ramificação** (nas telas do piloto: evento, mapa, origem, avisos):
   - ao passar o mouse, tocar ou focar pelo teclado num item (estação do anel, passiva, relíquia e bolsa da barra de run, técnica, fatia ou linha da legenda, chips do vilão no mapa), o detalhe **abre ao lado do item**, ligado a ele por um traço dourado, como um galho que sai do item. O lado é o que tiver espaço;
   - um item aberto por vez; abrir outro fecha o anterior; Esc fecha; tocar fora fecha;
   - no celular, o toque abre e um segundo toque no mesmo item fecha; quando não há espaço ao lado, o galho desce e o detalhe abre embaixo do item, sem cobrir a ação principal;
   - o conteúdo é o mesmo da dica de hoje (o texto vem do `data-tip`), num card estilizado de chumbo com filete dourado;
   - acessibilidade: o item tem foco visível, o detalhe é ligado por `aria-describedby` e lido pelo leitor de tela, e nada essencial depende do mouse;
   - fora das telas do piloto, a dica de hoje não muda. Se a ramificação entrar em `prototype/tooltip.ts`, ela é um modo novo ligado só nessas telas.
6. **Mapa do ciclo**: as estações do anel seguem a mesma regra (rótulo curto e ramificação com o vilão, a categoria e o que a etapa deu); o vilão da próxima luta continua no centro do anel.
7. **Docs**: `docs/visual/run-arcade.md` (a roda sozinha, a troca pela informação nova, os avisos, o uso da tela no PC, o anel com rótulos, a ramificação) e `docs/visual/componentes/roleta.md` (ícones nas fatias, legenda lateral, a roda sai com o resultado). Fragmento `changelog.d/arcade-ramos.md`.

## Briefing visual (só no contrato delegado ao Codex)
- **Siga** este contrato e o item 56 de `docs/decisoes.md` (chumbo, dourado e vermelho, sem papel claro), acima da tabela de materiais da Base. Do resto da Base valem tokens, foco visível, alvos de toque de 44 px, "Cada peça no seu espaço", movimento por token, modo instantâneo, menos movimento e contraste AA. Use o Impeccable e a skill `revisar-visual`.
- **Referência da ramificação**: um galho que nasce do item e leva a um card ao lado, como as árvores de habilidade dos jogos, não um balão solto.
- **Não mudam** (contrato com o código): `.rwheel`, `.rmap`, `.rtrail` (pode sair da vista, não do DOM), `#slot`, `#detail`, `#hud`, `#cta`, `[data-detail]`, `.result-card`, `.sticky-cta`, `data-tip`, as classes que `prototype/wheel.ts` e `wheelLabel.ts` consultam, o botão Girar e todos os `data-choice`, `data-sheet` e `data-opt`. Classe nova pode entrar.
- Em `rewards.ts`, mexa só nos avisos de nível, de melhoria e de ciclo; a relíquia e o baú ficam para o rollout. Não mexa na luta, no fim da run, no lobby nem nos textos (`src/data/strings/**`).
- Cor, fonte e duração só por token; formas em `::before`/`::after`.

## Fora do escopo
- O resto do Arcade, a luta, a Base do guia, a História, a Campanha e os menus.

## Decisões para o usuário
- **Agente:** o Codex faz também o TS das telas do Arcade e o modo novo da dica, por pedido do usuário.

## Achados
