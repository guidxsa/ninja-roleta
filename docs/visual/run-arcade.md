# Contrato visual: Run do Arcade

O Arcade é o piloto da identidade em chumbo, dourado e vermelho. Origem, mapa do ciclo, evento pré-luta e avisos de progressão usam placas escuras. A [Base](../visual.md#materiais) foi revista a partir dele (02/12/2026), e o baú do chefe e o fim da run seguiram a mesma linguagem. A luta e a roda têm contratos próprios ([Combate](combate.md) e [Roleta](componentes/roleta.md)).

## Resumo

| | |
|---|---|
| **Finalidade** | Uma sessão curta e ritmada: sortear, ver o próximo confronto, lutar, ganhar. Cada sorteio é um pequeno espetáculo |
| **Modo (Impeccable)** | *Experience* nas roletas; *Operate* no mapa do ciclo |
| **Identidade** | Uma arena circular em chumbo no celular e no tablet. No desktop, um duelo em três colunas. O dourado marca avanço e resultado |
| **Herda da Base** | Tipografia, tokens, foco, alvos de toque, menos movimento e faixas de tela |
| **Pode quebrar** | No piloto, a placa chancela também os resultados. A arte de cena aparece só no portal redondo |
| **Código** | `prototype/roleta/` (`session.ts`, `common.ts`, `screens/`, o relatório em `screens/end.ts`), `prototype/wheel.ts`; estilos `shinobi/arcade-piloto.css` e `shinobi/arcade-run.css` |
| **Cenários** | `roleta.origin`, `roleta.map`, `roleta.event.*`, `roleta.chest`, `roleta.relic` (espólio), `roleta.relic:level`, `roleta.levelup`, `roleta.upgrade`, `roleta.notice`, `roleta.end`, `meta.sheet.roleta` |

**Peças que são contrato com o código**: `.rwheel`, `.rmap`, `.rb-desk`, `data-choice` das ações, o botão Girar e as classes que o `wheel.ts` consulta.

## Barra da run

No celular e no tablet, a barra da run reúne o retrato redondo do ninja, os medidores de vida e chakra em anel e o acesso à **Ficha**. Os selos levam às passivas, relíquias e bolsa. A **Ficha** abre os detalhes em uma janela escura.

**A Ficha em duas páginas** (decisão do usuário, 02/12/2026): o alto fica fixo em todas as páginas (retrato, nome, nível, vida, chakra, XP e atributos). Embaixo, as abas **1 · Técnicas** (passivas com a descrição e técnicas) e **2 · Bolsa** (relíquias com o efeito e a bolsa) e uma seta vermelha que vira a página. No celular, o arrastar para o lado também vira; no teclado, as setas. A página aberta fica guardada no aparelho. Vale no painel do PC e na janela da Ficha.

## Composição

### Regras das telas do piloto

- **Roleta sozinha.** Nas telas de roleta (origem, evento e sub-rodas), só a roda e a legenda ocupam o centro. O anel das seis lutas fica no mapa e no aviso de ciclo novo.
- **Nada avança sozinho.** Depois de cada giro, o que saiu fica no centro com **Continuar**. A próxima roda, escolha ou tela só entra com o toque. Só o modo Instantâneo pula.
- **Sem cartão fantasma.** Uma ficha só aparece quando tem conteúdo. Na origem, a do ninja só entra depois de todas as roletas (antes, entregaria as próximas): no PC, ela aparece no centro como o resumo do que saiu, com **Re-rolar** e **Começar a run** embaixo, e volta ao lugar de sempre na run. O vilão só aparece depois do evento pré-luta. Nos avisos e na relíquia, a ficha do vilão não entra.
- **A legenda aponta a roda.** Mouse ou foco numa linha da legenda acende a fatia dela. A roda não acende a legenda: a fatia não é escolha (tarefa arcade-medalhao). Não há linha entre as duas.
- **Barra de ferramentas.** No celular, as ferramentas ficam à vista na faixa do alto ([Menus](menus.md)).
- **Etapa em três tempos** (tarefa arcade-medalhao, 03/12/2026). O mapa abre com o medalhão da categoria e o evento pendente marcado; **Girar o evento** já gira a roda do evento; o resultado termina em **Continuar**, que volta ao mapa com a arte da categoria no medalhão e **Revelar oponente**: no PC, o medalhão mantém a arte, anda um pouco para a esquerda e a ficha do vilão (com o retrato dentro) entra à direita; no celular, o retrato do vilão cobre o medalhão e a ficha fica embaixo; só então vem **Lutar**; a vitória termina no **espólio** ([run.md](../roleta/run.md)).
- **Medalhão ao fim de toda roda.** O que saiu aparece num medalhão grande, na cor da fatia e com o aro dourado, inclusive na última roda da origem.

### O anel do mapa

As seis lutas seguem em sentido horário, com a categoria de cada uma num **símbolo de perigo em traço** (`dangerGenin`, `dangerChunin`, `dangerJounin`, `dangerBoss` no `ICONS`, desenhados a partir das artes de perigo; decisão do usuário, 02/12/2026). As estações não levam o nome da categoria (a legenda diz o que cada símbolo é; tarefa mapa-arcade). A vencida tem filete dourado, retrato e marca de conclusão. A atual usa laca vermelha, e o chefe é maior. Entre as lutas, o símbolo do evento pré-luta (`preFight`) num pequeno círculo marca cada evento: dourado quando aconteceu, vermelho quando é o próximo e apagado quando vem depois (pedido do usuário, 03/12/2026). Sob o título, a ordem da etapa: **Evento**, depois **Luta · categoria**, com a parte atual acesa.

O símbolo padrão do evento pré-luta é o pergaminho de missão com um selo em losango (`preFight` no `ICONS`, desenhado pelo Codex). Usa a mesma linguagem de traço dos símbolos de perigo, em 24 × 24 e `currentColor`, e aparece no botão **Girar o evento**, na trilha Evento → Luta, na linha "Evento" do mapa, nos eventos do anel e no fundo da tela do evento.

Antes do evento, o círculo mostra a arte do evento pré-luta, o pergaminho de missão com lacre vermelho em losango pintado na série das artes de perigo (`public/img/evento/pre-luta.webp`; direção A escolhida pelo usuário, 03/12/2026; as outras ficam em `public/reserva/evento-opcoes/`), e a luta da etapa não fica destacada no anel (tarefa arcade-medalhao, 03/12/2026). Depois do evento, o círculo mostra o símbolo de perigo da categoria (pedido do usuário, 02/12/2026; a arte do estágio saiu do círculo). Embaixo do anel não há mais a categoria nem a recompensa: a trilha do alto diz a etapa, e a legenda, os vilões e a recompensa de cada categoria (tarefa mapa-arcade, pedido do usuário). Depois de **Revelar oponente**, o retrato do vilão cobre o símbolo só no celular; no PC o retrato fica na ficha ao lado, porque como fundo do medalhão perdia definição. Os símbolos ficam em `public/img/perigo/`: um kunai (genin), dois kunai cruzados (chunin), shuriken com kunai (jounin) e shuriken rachado em chamas (chefe). As outras direções que o usuário viu ficam em `public/reserva/perigo-opcoes/`.

**Legenda do anel** (tarefas legenda-arcade e mapa-arcade, pedidos do usuário, 03/12/2026). As marcas de chumbo seguem o molde da trilha Evento → Luta. Cada uma traz o ícone em ouro e o nome do símbolo (Genin, Chunin, Jounin, Chefe e Evento). A dica explica a marca. Nas categorias, a frase e a contagem vêm antes da grade de três colunas. Quem já apareceu no Livro Bingo tem retrato e nome, e os demais aparecem como incógnitas. A legenda fica entre o anel e a ação principal, em duas fileiras centradas de três e duas marcas no celular e em uma fileira no tablet e no desktop. No desktop, a legenda e as ações têm linhas próprias, e o anel se ajusta à altura disponível no palco. O aviso de ciclo novo mostra só o anel.

**Etapas que já passaram** (tarefa mapa-arcade). A estação vencida e o evento que já aconteceu abrem uma dica com o detalhe da etapa: a do evento diz qual saiu e o que ele mudou; a da estação, o vilão e só a recompensa da luta (relíquia, XP do baú, níveis). O que o evento deu nunca aparece como recompensa da luta. As estações e os eventos que ainda não chegaram não abrem dica; o detalhe deles vai só para o leitor de tela.

**Centro do anel** (tarefa mapa-arcade). O toque ou clique no medalhão faz o mesmo que o botão da faixa (**Girar o evento**, **Revelar oponente** ou **Lutar**), como o centro da roda nas roletas. O teclado segue no botão. O filete do medalhão ganha destaque com o mouse sobre o disco ou com o foco visível no botão. O destaque fica parado.

### Celular e tablet (abaixo de 1024 px)

- **Origem e evento.** A roda fica no centro, com a legenda em fichas arredondadas e **Girar** abaixo. A origem usa o selo e o kanji 忍. Quando o clã sai, ele vira o medalhão do resultado, acima das fatias vencedoras.
- **Resumo da origem.** A Ficha fica na faixa do alto. O medalhão e os resultados sorteados vêm em sequência, com o mesmo respiro entre as fichas de resultado e as ações **Re-rolar** e **Começar a run**. A altura acompanha o conteúdo sorteado.
- **Mapa.** O anel com o círculo da etapa. Depois do evento, o retrato do vilão no círculo, o nome no pé e a ficha do vilão abaixo. O botão principal fica numa faixa fixa no pé da tela, e **Abandonar run** é discreto, separado dele.
- **Resultados e avisos.** O resultado repete o ícone e a cor da fatia num medalhão. O selo 昇 marca nível e melhoria. O selo 道 marca o ciclo novo, com o anel reiniciado em volta do aviso e sem o medalhão no fundo.

### Desktop (a partir de 1024 px)

- **Palco sem terceira coluna** (layout F, decisão do usuário, 02/12/2026). A tela da run tem duas zonas: a Ficha do ninja à esquerda (em duas páginas) e o palco no resto da largura. A Ficha não rola a partir de 1280 × 800; até 920 px de altura, a descrição das passivas fica na dica, e só no piso (1024 × 720) o painel ainda rola um pouco por dentro. A roda, o anel e os avisos ficam centrados no palco e não se movem.
- **Mapa sem coluna à direita** (tarefa arcade-medalhao, 03/12/2026, substitui a proposta G). O medalhão grande da categoria ocupa o centro até o toque em **Revelar oponente**, depois do evento. Aí o medalhão desliza um pouco para a esquerda e a ficha do vilão entra logo à direita dele. No alto da ficha, o retrato fica ao lado do nome e da categoria. Vida, chakra, atributos, passiva e técnicas vêm abaixo, e a ficha rola por dentro se faltar altura. Embaixo do palco ficam a legenda, o botão principal e **Abandonar run**.
- **Centro na área útil.** A Ficha é fixa à esquerda, e a área útil é o resto da largura: roda, medalhão, mapa e avisos se centram no meio dela, do mapa ao espólio (pedido do usuário, 03/12/2026). Na origem, antes da run, não há Ficha: a roda se centra na tela toda, fora a barra lateral. Uma faixa vazia no pé sobe um pouco o que fica no centro.
- **Roda no centro, legenda à direita** (origem, evento e sub-rodas). A área útil tem três faixas (0,6 : 1,6 : 0,6): a roda na do meio e a legenda na da direita. O kunai fica abaixo do título da roda, sem cobri-lo. Na origem, o resumo final da Ficha mostra só a página das técnicas, sem as abas; tocar nela nunca gira a roda. A legenda é uma lista vertical. O clã sorteado vira o selo do retrato na Ficha, sem cartão na margem.

### Trocas de estado

A roda, a legenda e o botão saem juntos. Antes de uma sub-roda, o centro mostra o ícone grande e o nome do que saiu, com **Continuar**. O tempo e a versão com menos movimento seguem o [contrato da roleta](componentes/roleta.md).

### Detalhes

Os detalhes da barra de run, das marcas da legenda do anel e das etapas que já passaram abrem num cartão de chumbo ao lado do item, sem linha. Abrem por mouse, toque ou foco visível, e fecham com Esc, toque fora ou um segundo toque. A descrição se liga ao item por `aria-describedby`.

## Demais paradas do Arcade

- **Espólio** (a relíquia da vitória e o nível numa tela só; tarefa arcade-enxuto). A primeira linha é o XP da luta ("+40 XP da luta"). Os níveis ganhos na luta aparecem junto da relíquia, com a vida e o chakra novos e o despertar da linhagem, e **Seguir** leva à etapa seguinte. O sorteio (raridade e relíquia) acontece escondido, pela mesma regra. A relíquia sai de um baú laqueado com o selo 封 (`public/img/bau/`): fechado no centro, ele abre com um toque (fechado, abrindo, aberto), e a coluna de luz ganha a cor da raridade (ouro para comum, verde para incomum, vermelho para rara). A relíquia sobe de dentro do baú num medalhão de chumbo e ouro, com a raridade no aro, o nome e o efeito, e só então entra **Continuar**. Sem relíquia para sortear, o baú abre e mostra o XP. No modo Instantâneo, o baú já aparece aberto, com a relíquia; com menos movimento, as etapas trocam num esmaecer curto. A outra direção de baú fica em `public/reserva/bau-opcoes/`. Não há roda nem fundo de cena.
- **Baú do chefe** (só no modo infinito, do 2º ciclo em diante). O mesmo baú laqueado da relíquia da vitória, no centro, sem a vista do Vale do Fim. Ele abre com um toque, e três medalhões de chumbo e ouro sobem em leque, o do meio um pouco mais alto. O toque num medalhão o marca com o aro vermelho e mostra a raridade, o nome e o efeito numa placa chanfrada embaixo; só então o **Pegar** acende, com o nome da relíquia. No modo Instantâneo, os medalhões aparecem direto. No celular, os medalhões ficam em fila e o Pegar, preso no pé.
- **Fim da run: relatório de missão.** Uma placa de chumbo só, centrada, sem barraca, sem arte de fundo e sem a Ficha fixa ao lado (decisão do usuário, 02/12/2026, mistura dos caminhos D e E do [estudo](https://claude.ai/artifact/WKe1zkciF7a9NPVeWizXUY)).
  - **Cabeçalho:** o carimbo (勝 vitória, 敗 derrota, 報 abandono ou queda no infinito), o status ("Missão cumprida", "Missão falhou", "Missão abandonada" ou "Fim do modo infinito"), o ciclo, as lutas vencidas, o caminho, o recorde e, na derrota, quem venceu.
  - **Seis quadros:** as lutas do ciclo em que a run parou, com o retrato, a categoria e o que a etapa deu numa linha. A vencida tem filete e faixa dourados. A que parou a run fica acinzentada, com filete e faixa vermelhos (cinza no abandono), e as seguintes ficam acinzentadas, com filete tracejado. Sem vilão sorteado, o quadro mostra o símbolo de perigo da categoria. No PC, os seis ficam em fila, com um losango entre eles para o evento pré-luta; no tablet, três por linha; no celular, dois.
  - **Janela da etapa:** cada quadro é um botão e abre uma janela de chumbo com a ficha do vilão (com a força do ciclo), o evento pré-luta com o que ele mudou, o resultado do confronto e a recompensa da luta. Numa etapa não alcançada, a janela mostra a categoria e o símbolo. Fecha com Esc, Fechar ou toque fora, e o foco volta ao quadro.
  - **O ninja ao fim:** uma seção do relatório. No PC, retrato, nome, nível, vida e chakra, atributos, passiva, técnicas e relíquias. No celular, só retrato, nome e nível, com o botão **Ficha** para o resto.
  - **Ações:** Compartilhar e Nova run, presas no pé no celular. No Ninja Experiente, depois da vitória, **Seguir para o ciclo seguinte** é a ação principal, com a pergunta do infinito acima, e Nova run fica secundária.

## Textos

- A descrição do evento conta a cena em uma frase, sem instrução ("gire a roleta", "toque para escolher"): o que fazer está no botão e o detalhe na dica.
- O resultado diz o que mudou, curto e sem exclamação. A exclamação fica para os picos: subir de nível, o Sharingan evoluir.
