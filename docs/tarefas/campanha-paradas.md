---
objetivo: Converter para o chumbo as telas da run da Campanha que ficam fora da luta e ainda usam o material antigo (Vitória, nova tentativa, relíquia de elite, Descanso, Evento e Fim da run), seguindo os padrões já aprovados no Arcade (Espólio e Relatório de missão) com a forma de losango da Campanha. As regras de jogo e a História não mudam.
escopo: ["prototype/jornada/index.ts", "prototype/jornada/campaignPlate.ts", "prototype/jornada/relicChest.ts", "prototype/jornada/relics.ts", "prototype/styles/jornada-run.css", "prototype/styles/jornada.css", "prototype/styles/shinobi/**", "prototype/art.ts", "prototype/lab/scenarios/jornadaRun.ts", "prototype/lab/seeds*", "src/data/strings/jornada.ts", "docs/visual/run-campanha.md", "docs/ui-lab/SCREEN_INVENTORY.md", "docs/registro.md", "docs/decisoes.md", "docs/tarefas/campanha-paradas.md", "changelog.d/campanha-paradas.md"]
fora: ["src/core/**", "src/state/**", "src/data/jornada/**", "src/data/balance*", "prototype/jornada/battle.ts", "prototype/jornada/mapTable.ts", "prototype/jornada/teamSheet.ts", "prototype/jornada/moveset.ts", "prototype/jornada/rootTree*.ts", "prototype/roleta/**", "public/img/**", "tests/**"]
pronto: ["npm run check verde", "Vitória da Campanha: placa de chumbo com filete dourado e carimbo 勝, sem pergaminho; ryō, XP, recuperação e subida de nível (com o ponto de talento) como linhas com ícone e número, não como parágrafo", "luta de elite: a relíquia sai do baú da Campanha (relicChest, um medalhão) na mesma tela da vitória, como o Espólio do Arcade; sem a cena de revelação antiga", "nova tentativa (derrota com retry): a mesma placa com carimbo e filete vermelhos", "Descanso: Curar e Treinar como duas peças de chumbo com ícone, nome e números; efeito e motivo de bloqueio na dica", "Evento do nó Desconhecido: texto e opções em chumbo (a cena é chumbo, decisão 56); a faixa O que mudou continua", "Fim da run (vitória, derrota, Ninja Experiente e queda no infinito): Relatório de missão em placa de chumbo com carimbo, status, ciclo, percurso do estágio em losangos, equipe, relíquias e ações; Continuar ciclo segue como ação principal no Ninja Experiente", "História sem mudança visual: notice, evento, descanso e fim da História seguem como estão (conferir jornada.event, jornada.rest, jornada.end:story-victory e jornada.end:story-defeat antes e depois)", "Instantâneo e menos movimento valem em todas as telas novas", "contraste AA (4,5:1; 3:1 em texto grande); alvos de 44 px; sem rolagem horizontal a 360 px", "cenários do UI Lab da Campanha para cada tela (ver Briefing), com seed quando houver sorteio", "seções Paradas, Baú da relíquia e Em aberto de docs/visual/run-campanha.md atualizadas, mais uma seção Fim da run", "fotos dos cenários a 360, 390, 1280 e 1920 px, no grafite e com menos movimento (skill revisar-visual)"]
agente: claude
superficie: ["run-campanha"]
aprovado: 2026-12-08
---

# Paradas e fim da run da Campanha em chumbo

## Pedido
Depois de testar o staging (06/12/2026), o usuário perguntou: "as telas de pós vitória já foram tratadas? As outras telas que não são do combate em si e deveriam estar nesse pacote". Não foram: no staging `cf00392`, a tela Vitória! da Campanha ainda é o pergaminho claro, e o `docs/visual/run-campanha.md` diz em Em aberto que "as paradas e o fim da run ainda têm telas com os materiais anteriores". O usuário pediu o plano pronto para executar com "prossiga".

## Contexto
- `docs/decisoes.md`, item 56: identidade em chumbo, dourado e vermelho; papel só como objeto do mundo (a cena também é chumbo); forma da Campanha é o losango de carta. Loja, moveset, paradas e fim ficaram para tarefas próprias. Loja e moveset já foram feitos (o Moveset em janela no PR #247).
- Já em chumbo na Campanha: mesa e carta, coluna da equipe, Ficha em janela, Loja, Moveset, Árvore, revelação da equipe, baú do chefe e do tesouro (`relicChest.ts`).
- Referência aprovada no Arcade, `docs/visual/run-arcade.md`, Demais paradas do Arcade: **Espólio** (XP, níveis e relíquia numa tela só, com o baú) e **Relatório de missão** (placa de chumbo, carimbo 勝/敗/報, percurso, o ninja ao fim e ações).
- Código (todo em `prototype/jornada/index.ts`): `fightStop` monta as linhas da vitória e chama `notice()` (vitória, retry e lição) e `relicReveal()` (elite); `restStop` e `restTrainButton`; `eventStop` (o Desconhecido da Campanha vira evento em 55% dos casos, `src/data/jornada/balance.ts`); `endScreen` e `missionReport`. `notice`, `eventStop` e `endScreen` são usados também pela História: a Campanha ganha o caminho próprio por `run.mode === 'generic'`, e a História fica igual (a conversão dela é a tarefa da run da História).

## Plano
1. **Vitória e nova tentativa**: um caminho da Campanha para o aviso pós-luta (placa de chumbo, carimbo, linhas com ícone). Os dados das linhas saem do `outcome` que o `fightStop` já tem (ryō, XP, talento, ryō de talento, recuperação, níveis); só a montagem muda. A lição inevitável é da História e não muda.
2. **Elite**: na Campanha, a relíquia da elite entra na tela da vitória pelo `relicChest` com um medalhão (o mesmo do tesouro), no lugar do `relicReveal` separado.
3. **Descanso**: as duas opções como peças de chumbo, com a arte do estágio escurecida ao fundo (seção Paradas do contrato visual).
4. **Evento**: texto, retrato e opções em chumbo no caminho da Campanha; minijogos e a faixa O que mudou continuam.
5. **Fim da run**: o Relatório de missão da Campanha no padrão do Arcade, com o percurso do estágio (os nós feitos, em losango), a equipe e as relíquias.
6. Strings novas em `src/data/strings/jornada.ts`; cenários do UI Lab; contrato visual; fragmento `changelog.d/campanha-paradas.md`; fotos.

## Briefing visual
- **Siga** a Base (`docs/visual.md`) e `docs/visual/run-campanha.md`; material igual ao da Loja em janela e do baú da Campanha (`--chumbo-*`, `--filete`, chanfro em `::before`/`::after`, forma de losango). Referência de composição: Espólio e Relatório de missão do Arcade (`docs/visual/run-arcade.md`).
- **Cenários do UI Lab** (criar os da Campanha em `prototype/lab/scenarios/jornadaRun.ts`, montando sobre uma run de `pathRun`/`path(...)`): `jornada.victory:path` (luta comum, com subida de nível), `jornada.victory:path-elite` (com o baú da elite), `jornada.retry:path`, `jornada.rest:path`, `jornada.event:path`, `jornada.end:path-defeat`; e conferir os já existentes `jornada.end:path-victory`, `jornada.end:path-victory-expert` e `jornada.end:infinite`. Para a História, fotografar antes e depois `jornada.event`, `jornada.rest`, `jornada.battle:lesson`, `jornada.end:story-victory` e `jornada.end:story-defeat`: devem sair iguais.
- **Contrato que não muda**: `data-choice` de todas as telas (`ok`, `heal`, `train`, `continue`, as opções do evento), `.joptions`, `.jrest-opt`, `.jchest` (`data-stage`, `.is-open`), `.jchest-art`, `data-choice="open"`, `.jchest-medal` (`data-relic`, `.on`, `aria-pressed`), `.jchest-plate`, `.jchest-evo`, `data-choice="take"`, `.jreport-*` usados pelo TS e `.sticky-cta`. Classes novas da Campanha com prefixo próprio (`jcampaign-…`).
- **Regras**: tokens, sem cor solta fora de arte, sem emoji (ícones do `ICONS`), botões simples com detalhes na dica, sem brilho, sem rolagem horizontal a 360 px; no celular, um toque e o botão principal preso no pé.

## Fora do escopo
- Regras, números, recompensas e o que cada parada dá (nada em `src/core` nem nos dados).
- A luta (combate tem contrato próprio), a mesa, a Ficha, a Loja, o Moveset e a Árvore.
- Qualquer mudança visual na História e no Arcade.
- Ilustrações novas (`public/img/**`); os estágios g1–g3 seguem com as imagens provisórias.

## Decisões para o usuário
- **Sem estudo de design antes** (o item 56 pede um estudo por superfície): para executar com um "prossiga", o contrato segue os padrões que o usuário já aprovou no Arcade (Espólio e Relatório de missão), adaptados ao losango da Campanha. Se preferir ver opções antes, pedir o estudo no lugar do "prossiga".
- **Tudo pelo Claude Code** (pedido do usuário em 08/12/2026: "prossiga sem o uso do codex, faça tudo pelo claude code"), estrutura e acabamento na mesma branch, como no lote da identidade (item 56). O `check:escopo` vai avisar da área do Codex; é esperado.
- **Elite junta vitória e relíquia numa tela**, como o Espólio do Arcade, em vez de duas telas seguidas.

## Achados
