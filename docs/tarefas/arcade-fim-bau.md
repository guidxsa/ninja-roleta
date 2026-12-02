---
objetivo: Levar o fim da run e o baú do chefe do Arcade para a identidade em chumbo - o fim como relatório de missão com seis quadros de luta e o ninja dentro do relatório, e o baú do chefe como o baú que se abre em três medalhões.
escopo: ["prototype/roleta/screens/end.ts", "prototype/roleta/screens/rewards.ts", "prototype/roleta/common.ts", "prototype/art.ts", "prototype/styles/shinobi/**", "src/data/strings/roleta.ts", "prototype/lab/scenarios/roleta.ts", "tests/uilab.test.ts", "docs/visual/run-arcade.md", "docs/visual.md", "docs/tarefas/arcade-fim-bau.md", "changelog.d/arcade-fim-bau.md"]
fora: ["src/core/**", "src/data/roleta/**", "src/data/balance*", "prototype/roleta/screens/battle.ts", "prototype/roleta/screens/lobby.ts", "prototype/roleta/screens/map.ts", "prototype/roleta/screens/event.ts", "prototype/roleta/screens/origin.ts", "prototype/jornada/**", "scripts/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (roleta.end:victory, roleta.end:victory-expert, roleta.end:defeat, roleta.end:abandoned, roleta.end:infinite, roleta.chest) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "nenhuma peça de papel claro e nenhuma barraca nas duas telas", "na derrota e no abandono, o quadro de quem parou a run e os seguintes ficam acinzentados", "quadro sem vilão sorteado mostra o símbolo de perigo da categoria", "o toque, o clique ou o Enter num quadro abre a janela da etapa; Esc, Fechar e o toque fora fecham, e o foco volta ao quadro", "o baú do chefe abre com um toque e só libera Pegar depois da escolha; no modo Instantâneo, os medalhões aparecem direto", "Compartilhar, Nova run e Seguir para o ciclo seguinte continuam com os mesmos data-choice", "texto com contraste AA"]
agente: claude
superficie: ["run-arcade"]
aprovado: 2026-12-02
---

# Arcade: fim da run em relatório e baú do chefe em medalhões

## Pedido
Segunda tarefa do lote "identidade em todas as telas". O [estudo](https://claude.ai/artifact/WKe1zkciF7a9NPVeWizXUY) teve duas rodadas. As respostas do usuário (02/12/2026):
- **Fim da run:** nenhum caminho da primeira rodada serviu, e "a ideia de ser um relatório me agrada mais". Na segunda rodada: "Gostei MUITO do E, acredito que daria para fazer uma mistura entre D e E".
  - "Na parte do D eu gostei principalmente de quebrar a ficha fixa do lado esquerdo e a inclusão dele no relatório."
  - "A parte do E os quadros dos vilões parece muito bom. Gostaria que ao falhar, usasse um filtro acinzentado no oponente que falhou e nos próximos."
  - "Adicione os símbolos já criados para os níveis de enfrentamento em cards que têm apenas o nível de vilão."
  - "Ao clicar no card abrir um pop-up, uma janela descritiva com as informações daquele vilão e as ocorrências daquele evento."
- **Baú do chefe:** caminho A, o baú que se abre em três.
- **Lobby:** a etiqueta de papel dos cards vai para a tarefa dos Menus, junto com as capas.
- **Infinito:** no Ninja Experiente, "Seguir para o ciclo seguinte" é a ação principal, e Nova run fica secundária.
- **Quem faz:** o Claude, inclusive o visual, como exceção pedida para o lote.

## Contexto
- A Base em chumbo entrou no staging (#174, `docs/visual.md`). Os tokens comuns estão em `shinobi/base.css`, e o fim e o baú estão marcados como "a converter" no `docs/visual/run-arcade.md`.
- Hoje o fim (`prototype/roleta/screens/end.ts`) tem o relatório e a Ficha em papel, a trilha em lista (`stageTrail` em `common.ts`) e a barraca de fundo (`rstage`). O baú do chefe (`chestScreen` em `rewards.ts`) usa três cartões `.parchment` sobre a vista do Vale do Fim.
- Os dados para o relatório já existem e nada muda no core:
  - por etapa, o vilão (`run.used`, `run.villainId`), o evento pré-luta e o que a etapa deu (`camp.log`, chave `ciclo:etapa`);
  - o resultado da run, o ciclo, as lutas vencidas, o recorde e a Ficha (`camp.player`);
  - a ficha completa do vilão (`villainCard`), que o mapa já usa.
- O baú da relíquia da vitória (`relicRewardScreen`, `chestArt`) e os símbolos de perigo (`dangerArt`, `public/img/perigo/`) já existem.

## Plano
1. **Fim da run: um relatório de missão só, em chumbo** (sem barraca, sem arte de fundo e sem o painel fixo da Ficha à esquerda):
   - **Cabeçalho:** o carimbo (勝 na vitória, 敗 na derrota, 報 no abandono), o status ("Missão cumprida", "Missão falhou", "Missão abandonada"), o ciclo, o caminho, as lutas vencidas, o recorde quando houver e, na derrota, quem venceu.
   - **Seis quadros:** um por luta do ciclo em que a run parou, com o retrato do vilão, a categoria e o que a etapa deu numa linha curta. Entre os quadros, um losango marca o evento pré-luta. O quadro vencido tem filete e faixa dourados.
   - **Na derrota e no abandono:** o quadro de quem parou a run fica acinzentado e com a marca vermelha, e os seguintes ficam acinzentados e com filete tracejado.
   - **Quadro sem vilão sorteado:** mostra o símbolo de perigo da categoria (`dangerArt`), acinzentado.
   - **O ninja ao fim:** uma seção do próprio relatório, com retrato, nome, origem, nível, vida e chakra, atributos, passiva e técnicas (as peças de `sheetHtml` ou do piloto), e o botão **Ficha** para a completa.
   - **Ações:** Compartilhar e Nova run. No Ninja Experiente, depois da vitória, **Seguir para o ciclo seguinte** é a ação principal, e Nova run fica secundária.
   - **Composição:**
     - no PC, o relatório centrado, com os seis quadros numa fila e o ninja embaixo deles, ou ao lado se couber sem rolar;
     - no tablet, os quadros em três por linha;
     - no celular, os quadros em dois por linha, o ninja recolhido numa linha que abre a Ficha e as ações presas no pé.
2. **Janela da etapa:** cada quadro é um botão. Mouse, toque, Enter ou espaço abrem uma janela de chumbo com:
   - a ficha do vilão (`villainCard`);
   - o evento pré-luta daquela etapa;
   - o resultado da luta;
   - o que a etapa deu (`camp.log`).
   Num quadro sem vilão, a janela mostra só a categoria e o símbolo, e diz que a etapa não foi alcançada. Fecha com Esc, Fechar e toque fora, e o foco volta ao quadro (`openDialog`). A trilha em lista sai da tela, e cada quadro tem o seu rótulo para o leitor de tela.
3. **Baú do chefe:**
   - o mesmo baú laqueado da relíquia da vitória, no centro, sem a vista do Vale do Fim;
   - o toque abre o baú (fechado, abrindo, aberto), e três medalhões de chumbo e ouro sobem em leque;
   - o toque num medalhão o marca com o aro vermelho (`aria-pressed`) e mostra nome, raridade e efeito numa placa embaixo, e só então o **Pegar** acende;
   - no modo Instantâneo, os medalhões aparecem direto. Com menos movimento, as etapas trocam num esmaecer curto;
   - no celular, os medalhões em fila e o Pegar preso no pé.
4. **Textos novos** em `src/data/strings/roleta.ts`: os status do relatório, o rótulo do quadro, os títulos da janela e "não alcançada".
5. **Docs:** `docs/visual/run-arcade.md` (o fim e o baú novos, sem a marca "a converter") e, se preciso, a frase do relatório de missão na Base (`docs/visual.md`). Fragmento `changelog.d/arcade-fim-bau.md`.
6. **Conferência:** fotos do UI Lab nos tamanhos da Base, e um cenário de laboratório para a janela da etapa e o baú aberto, se a seed não chegar lá.

## Fora do escopo
- O lobby e a etiqueta dos cards (tarefa dos Menus).
- A luta, o mapa, o evento, a origem e a Ficha, que já seguem o piloto.
- Regras, números, recompensas e o texto de Compartilhar.

## Decisões para o usuário
- **Ciclo do infinito:** depois do ciclo 2, os quadros mostram o ciclo em que a run parou, e o cabeçalho diz o número do ciclo. Os ciclos anteriores não entram no relatório, porque a run só guarda os vilões do ciclo atual (`run.used` recomeça a cada ciclo).
- **Abandono:** o quadro da etapa em que o jogador saiu recebe a marca de abandono, e não a de derrota.

## Achados
- **CSS morto em `shinobi/arcade-run.css`:** as regras do fim e do baú antigos (`.rend*`, `.rchest*`, `.rchest .jrboss-*`) ficaram sem uso. Uma delas (`.rend-decision { grid-area: decisao }`) abria uma coluna a mais no relatório e foi anulada com `grid-area: auto`. A issue não foi aberta: a criação foi negada nesta sessão.
