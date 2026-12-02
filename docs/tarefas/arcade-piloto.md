---
objetivo: Piloto da identidade nova (chumbo, dourado e vermelho, cards estilizados, sem papel claro) no Arcade - barra de run fixa no alto e o ciclo de seis lutas em anel em volta da roda centralizada, no evento pré-luta e no mapa do ciclo, e a origem sem o pôster do Sasuke.
escopo: ["prototype/roleta/common.ts", "prototype/roleta/screens/event.ts", "prototype/roleta/screens/map.ts", "prototype/roleta/screens/origin.ts", "prototype/wheel.ts", "prototype/wheelLabel.ts", "prototype/art.ts", "prototype/styles/**", "public/img/shinobi/**", "docs/visual/run-arcade.md", "docs/visual/componentes/roleta.md", "docs/tarefas/arcade-piloto.md", "changelog.d/arcade-piloto.md"]
fora: ["src/**", "prototype/roleta/screens/battle.ts", "prototype/roleta/screens/end.ts", "prototype/roleta/screens/rewards.ts", "prototype/roleta/screens/lobby.ts", "prototype/jornada/**", "prototype/lab/**", "scripts/**", "tests/**", "docs/visual.md", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (roleta.map, roleta.map:boss, roleta.map:cycle2, roleta.event.akatsuki, roleta.event.training, roleta.event.item, roleta.event.summon, roleta.event.jokenpo, roleta.origin, roleta.origin:expert) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "a roda fica centralizada no evento e na origem, em todas as larguras", "nenhum nome de fatia some depois do resultado: a vencedora se destaca e as outras continuam legíveis (na fatia ou na legenda)", "nenhuma peça de papel claro nas telas do piloto", "a origem não mostra noite.jpg nem nenhum personagem ao fundo", "texto com contraste AA", "a luta do Arcade não muda"]
agente: codex
superficie: ["run-arcade", "componentes/roleta"]
aprovado: 2026-12-01
---

# Piloto da identidade nova no Arcade: barra de run e arena da roda

## Pedido
O usuário decidiu (01/12/2026) que a identidade visual do **jogo todo** passa a ser **chumbo, dourado e vermelho**, com **cards em formatos estilizados**, sem os pergaminhos de papel claro. O Arcade é o piloto. Do [estudo de composição](https://claude.ai/artifact/5CKk5j7aurvwUAkhfax1Az), ele escolheu a **mistura dos caminhos B e C**: a barra de run fixa no alto (B) com o ciclo de seis lutas em anel em volta da roda (C). Outras falas dele que valem aqui:
- "gostaria de que a composição da tela parecesse uma run de jogo mesmo";
- "o fato da roleta se manter à esquerda e não centralizado me incomoda, existem textos invisíveis na roleta";
- "o plano de fundo mostrando a imagem por trás de todas as telas não ficou algo muito agradável";
- "acho legal a tela da roleta ter um fundo diferente para cada tipo de roleta, caso pré-luta uma arte, caso de recompensa outra. Gosto da ideia de uma imagem que ajude a remeter qual estágio é o atual, mas ela precisa ser aplicada de outra forma";
- "a imagem atrás da roleta de origens do Arcade ser o Sasuke não faz o menor sentido".

## Contexto
- Hoje (#159) a arte da categoria cobre a página inteira e a barraca emoldura tudo; a roda fica à esquerda; as fatias perdem o nome depois do resultado (classe `dim` em `prototype/wheel.ts`); ficha, resultado e baú são papel claro.
- A origem cai em `img/cenas/noite.jpg` (o pôster da perspectiva do Sasuke) por falta da vaga `roleta` (`rstage()` em `prototype/roleta/common.ts` e o fallback em `shinobi/arcade-run.css`).
- A Base (`docs/visual.md`, Materiais) ainda prescreve papel para história, decisão e recompensa. **Ela não muda nesta tarefa**: muda depois, a partir do piloto aprovado. As telas do piloto seguem este contrato, não a tabela de materiais.

## Plano
1. **Linguagem nova** (só nas telas do piloto: evento pré-luta, mapa do ciclo, origem):
   - superfícies em **chumbo** (os tons de grafite e sumi da paleta), **dourado** para filete, destaque e conquista, **vermelho** para ação e perigo. Nenhuma peça de papel claro;
   - **cards estilizados**: chumbo chanfrado com filete dourado; a forma muda com o tipo (vilão, técnica, relíquia, resultado), por exemplo cantos cortados diferentes, uma aba, um selo encaixado. Formas sempre em `::before`/`::after`, nunca no elemento;
   - tokens novos entram na paleta Shinobi (`prototype/styles/shinobi/base.css`), sem cor solta fora de arte.
2. **Barra de run fixa no alto** (todas as telas do piloto depois da origem; na origem, só depois das roletas):
   - retrato e nome do ninja, nível, vida e chakra, a passiva (ícone, detalhe na dica), as relíquias e a bolsa (ícones), e o botão **Ficha**;
   - no celular, a mesma barra mais baixa: retrato, vida, chakra e Ficha; o resto abre na Ficha.
3. **Arena da roda** (evento pré-luta e origem):
   - a roda **centralizada** na tela, grande;
   - em volta dela, um **anel com as seis lutas do ciclo** como estações (vencida em dourado, atual em vermelho, por vir em chumbo, o chefe maior). Na origem, o anel não aparece (ainda não há ciclo);
   - **dentro do anel, atrás da roda**, a arte da categoria do estágio atual, recortada em círculo como um portal (é aqui que a imagem do estágio passa a ter lugar). Fora do anel, nada de foto;
   - o fundo da tela é **chumbo com um motivo em traço por tipo de roleta**: pré-luta com o dado e acento vermelho; origem com kanji e selos; deixe os tokens prontos para recompensa (dourado, baú) e nível (carimbo), que entram no rollout;
   - o resultado entra **embaixo da roda**, num card estilizado, com as ações; a roda não sai do centro;
   - **nomes nunca somem**: depois do resultado, a fatia vencedora se destaca (anel dourado, as outras um pouco mais escuras) e todos os nomes seguem legíveis, na fatia ou na legenda, com 12 px no mínimo e contraste AA;
   - no celular: o anel encolhe junto com a roda (estações menores), o resultado e as ações vêm embaixo, o Girar preso ao pé como hoje.
4. **Mapa do ciclo** (sem roda): o **anel das seis lutas é o próprio mapa**, grande e centralizado; no centro do anel, o portal com a arte da categoria e o **vilão da próxima luta** em destaque (retrato, nome, elemento, números principais, técnicas); cada estação do anel mostra o rosto do vilão vencido ou o ícone da categoria, e o evento pré-luta aparece como uma marca entre as estações. Abaixo do anel, a ação principal ("Seguir: evento pré-luta" ou "Lutar") e **Abandonar run** em perigo. A trilha em lista atual sai da vista no desktop; o que a etapa vencida deu fica na dica da estação (e no leitor de tela). No celular, o anel cabe na largura e o vilão vem logo abaixo dele.
5. **Origem**: sai o fallback `noite.jpg`; o fundo é o chumbo com o motivo da origem (kanji e selos), sem personagem. A roda centralizada, como no evento.
6. **Docs**: `docs/visual/run-arcade.md` (barra de run, arena da roda, mapa em anel, origem) e `docs/visual/componentes/roleta.md` (roda centralizada, nomes que não somem, fundo por tipo). Marque no topo do `run-arcade.md` que o Arcade é o piloto da identidade nova e que a Base ainda será revista. Fragmento `changelog.d/arcade-piloto.md`.

## Briefing visual (só no contrato delegado ao Codex)
- **Siga** este contrato acima da tabela de materiais da Base. Do resto da Base valem: tokens, foco visível, alvos de toque de 44 px, "Cada peça no seu espaço", movimento (durações por token, modo instantâneo, menos movimento) e contraste AA. Use o Impeccable e a skill `revisar-visual`.
- **Referências** (no estudo): Pokémon Roulette (roda sozinha no centro, estado da run fixo), Slay the Spire (barra de run no alto), Hades (card com forma por tipo). Nada de papel, pergaminho rasgado ou nuvem em espiral nas telas do piloto.
- **Não mudam** (contrato com o código): `.rwheel`, `.rmap`, `.rb-desk`, `.rtrail` (pode sair da vista, não do DOM), `#slot`, `#detail`, `#hud`, `#cta`, `[data-detail]`, `.result-card`, `.sticky-cta`, as classes que `prototype/wheel.ts` e `wheelLabel.ts` consultam, o botão Girar e todos os `data-choice`, `data-sheet` e `data-opt`. Classe nova pode entrar.
- Não mexa na luta, no fim da run, nas recompensas, no lobby (ficam para o rollout) nem nos textos (`src/data/strings/**`). Se a barra nova precisar existir nessas telas para não quebrar, deixe-a só nas telas do piloto e diga no resumo.
- Cor, fonte e duração só por token; formas em `::before`/`::after`.

## Fora do escopo
- O resto do Arcade (recompensa, relíquia, baú, nível, aviso, melhoria, fim, lobby) e a luta: rollout depois do piloto aprovado.
- A Base do guia (`docs/visual.md`, `DESIGN.md`): revista depois do piloto.
- História, Campanha e menus.

## Decisões para o usuário
- **Identidade nova no jogo todo** (decisão do usuário, 01/12/2026): o Claude registra em `docs/decisoes.md` no commit desta tarefa.
- **Agente:** o Codex faz também o TS das telas do Arcade, por pedido do usuário.

## Achados
