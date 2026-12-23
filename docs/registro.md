# Registro de design

Histórico das decisões e das simulações por versão, movido do `CLAUDE.md` na v0.47.2 sem cortes. É consulta: as regras vigentes estão nos outros docs e o que falta decidir está em [decisoes.md](decisoes.md). Ao fechar uma versão que muda o design, acrescentar o resumo e a simulação na frente certa.

## Selamento e Expansão no Arcade (tarefa arcade-selo-expansao, 22/12/2026)

A revisão de IA da v0.101.0 achou dois erros nas ativas de momento, e o usuário aprovou a correção ("sim"). O **Selamento** podia tirar a única técnica dos Irmãos Demônio, que ficavam 2 rodadas sem atacar no nível 1 e 6 no nível 7: agora pede que o vilão tenha outra técnica, como o Selamento automático de antes ([#291](https://github.com/guidxsa/ninja-roleta/issues/291)). A **Expansão** dura a luta inteira, e o 2º uso do nível 7 nunca saía: agora ela tem 1 uso em qualquer nível ([#292](https://github.com/guidxsa/ninja-roleta/issues/292)).

Uma origem por vez, 2000 runs em cada seed (2 e 3), vence o 1º ciclo:

| Origem | Aventureiro antes | depois | Ninja Experiente antes | depois |
|---|---:|---:|---:|---:|
| Uzumaki | 81,0 e 81,8% | 81,2 e 81,5% | 54,3 e 55,8% | 52,4 e 53,7% |
| Akimichi | 79,3 e 79,5% | iguais | 53,6 e 51,3% | iguais |

## Ritmo e desafio da História (tarefa historia-ritmo, 22/12/2026)

Trabalho feito pelo Codex em 13/12/2026, com a variante aprovada pelo usuário, e integrado pelo Claude em 22/12/2026 depois de medir de novo ("Pode integrar"). A Muralha de Terra tem um uso por tentativa no Domo da História, o que trata a [issue #275](https://github.com/guidxsa/ninja-roleta/issues/275). O ataque dos inimigos sobe na Emboscada do Som e em todas as fases de Gaara (×1,15) e no Vale do Fim (×1,30), conforme o [roteiro](jornada/roteiro.md#ajustes-por-encontro-na-história).

História no Aventureiro, 1200 partidas de cada lado (300 em cada seed, de 2 a 5), sobre o staging de 22/12/2026:

| Medida | Antes | Depois |
|---|---:|---:|
| Vitória (meta 75 ±5) | 86,5% | 79% |
| Vitória por seed | 85, 87, 85, 89% | 77, 79, 78, 82% |
| Rodadas do Domo, mediana / percentil 90 | 42 / 53 | 26 / 31 |
| Domo, lutas com 40 rodadas ou mais | 672 de 1066 | 0 de 1034 |
| Derrotas definitivas na Emboscada do Som | 14 | 43 |
| Derrotas definitivas no Vale do Fim | 10 | 72 |

A vitória fica no alto da faixa. O Domo ainda é a luta mais longa da História, quase empatado com o Gaara (25 rodadas na mediana), e o reforço no Gaara quase não pesa: nenhuma derrota definitiva e 5 tentativas extras.

## Só o Claude Code (tarefa harness-so-claude, 22/12/2026)

O usuário decidiu que o projeto usa apenas o Claude Code. Saíram o guia do Codex, a delegação (`npm run delegar`), os hooks em `.codex/`, a divisão por área (visual do Codex, implementação do Claude) e o aviso `area-do-agente` do `check:escopo`. Decisões dele: as **imagens** novas são geradas pelo usuário, com instrução e integração do Claude; a **revisão de IA da release** passa a um subagente do Claude sem o contexto da conversa, só para informar; o `AGENTS.md` continua a fonte única; a branch `feature/historia-ritmo-e-desafio` (trabalho do Codex sem PR) fica intacta e é avaliada depois. O histórico (este registro, os contratos antigos, os créditos de arte) não foi reescrito.

## Portões do Prodígio e Selamento (tarefa arcade-portoes-balanco, 22/12/2026)

O usuário aprovou os dois ajustes ("Aplicar os dois"): no Arcade, os **Portões automáticos** do Prodígio abrem com 50/35/25/15% do HP (eram 60/45/30/15) e custam 2% do HP por portão aberto a cada rodada (era 1%); o **Selamento** do Uzumaki volta a 2 rodadas, 3 no nível 7 (eram 1 e 2 desde a tarefa de baixo, no mesmo dia).

Uma origem por vez, 2000 runs (±1), seed 2 (vence o 1º ciclo); "vale" é a diferença para o bot que nunca usa a ativa:

| Origem | Aventureiro antes | depois | Ninja Experiente antes | depois | A ativa vale (NE) antes | depois |
|---|---:|---:|---:|---:|---:|---:|
| Prodígio | 85% | 81% | 61% | 53% | +4 | +8 |
| Uzumaki | 80% | 81% | 53% | 54% | +1 | +3 |

`npm run sim:origens -- --runs 300 --seed 2`, depois (±3): Comum 80% e 49%, Akimichi 79% e 54%, Inuzuka 85% e 56%, Prodígio 77% e 58%, Uchiha 83% e 52%, Hyuuga 82% e 54%, Uzumaki 79% e 57%, Senju 88% e 59%.

## Balanço das ativas de momento (tarefa arcade-ativas-balanco, 22/12/2026)

O usuário aprovou três cortes para as origens que passaram da meta no Ninja Experiente ("Sim, aplica 1 a 3"): a **Rotação** corta 1 golpe (eram 2), a **Vontade do fundador** cura 10% do HP (eram 20%) e o **Selamento** dura 1 rodada, 2 no nível 7 (eram 2 e 3).

`npm run sim:origens -- --runs 300 --seed 2` (vence o 1º ciclo; as outras cinco origens não mudaram):

| Origem | Aventureiro antes | depois | Ninja Experiente antes | depois |
|---|---:|---:|---:|---:|
| Hyuuga | 89% | 84% | 64% | 54% |
| Uzumaki | 83% | 83% | 57% | 55% |
| Senju | 90% | 90% | 72% | 61% |

Com 300 runs a vitória oscila uns ±3 pontos. A mesma medida com uma origem por vez e 2000 runs (±1), seed 2; "vale" é a diferença para o bot que nunca usa a ativa:

| Origem | Aventureiro antes | depois | Ninja Experiente antes | depois | A ativa vale antes | depois |
|---|---:|---:|---:|---:|---:|---:|
| Hyuuga | 88% | 84% | 66% | 56% | +24 | +14 |
| Uzumaki | 81% | 80% | 54% | 53% | +3 | +1 |
| Senju | 89% | 85% | 68% | 60% | +15 | +7 |

O que a medida maior mostrou: o Uzumaki já estava na faixa antes do corte, e agora o Selamento quase não pesa; o Senju segue acima (sem usar a ativa já faz 53%), e curar 8% em vez de 10% não muda nada (58% e 59% com 1000 runs). `check:meta` verde: Arcade 80% e 58%.

**Prodígio, medido e não aplicado** (2000 runs, seed 2): o excesso vem dos Portões automáticos, não de Forçar.

| Variante | Aventureiro | Ninja Experiente | Forçar vale (NE) |
|---|---:|---:|---:|
| Hoje | 85% | 61% | +4 |
| Forçar com 40% (hoje 60%) | 84% | 60% | +2 |
| Portões abrem mais tarde (50/35/25/15% do HP; hoje 60/45/30/15) | 82% | 59% | +9 |
| Portões custam 2% do HP por portão e rodada (hoje 1%) | 82% | 56% | +6 |
| Abrem mais tarde e custam 2% | 81% | 53% | +8 |
| Portões custam 3% | 75% | 49% | +4 |
| Taijutsu ×1,2/1,35/1,5/1,65 (hoje ×1,3/1,5/1,7/1,9; mexe também no clássico) | 83% | 55% | +5 |

## Ativas de momento no Arcade (tarefa arcade-ativas, 15/12/2026)

Variante B do item 60 (aprovada pelo usuário: "pode implementar as recomendadas"). Cada origem do sorteio tem de novo uma ativa, grátis e sem gastar a vez, 1 uso por luta e 2 no nível 7: Esforço em roleta (Comum), Expansão (Akimichi), Fera (Inuzuka), Forçar o portão (Prodígio), Cópia (Uchiha), Rotação (Hyuuga), Selamento com alvo escolhido (Uzumaki) e Vontade do fundador (Senju). O que a passiva fazia sozinha nesses momentos passa a sair pelo botão (`manual` no kit), com os números do Arcade. A luta avisa quando o vilão prepara a técnica mais forte. Decidido sozinho, para o usuário revisar (item 60): a Pílula do clã automática do Akimichi saiu, e no nível 7 ficam as Pílulas em roleta; o Hyuuga ficou sem despertar no nível 4.

`npm run sim:origens -- --runs 300 --seed 2` (vence o 1º ciclo); "sem usar a ativa" é o mesmo jogo novo com `--sem-ativas`:

| Origem | Aventureiro antes | depois | sem usar a ativa | Ninja Experiente antes | depois | sem usar a ativa | Ativas por luta (Av / NE) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Comum | 84% | 80% | 75% | 52% | 49% | 34% | 1,0 / 1,1 |
| Akimichi | 78% | 79% | 79% | 56% | 54% | 48% | 0,4 / 0,9 |
| Inuzuka | 90% | 85% | 86% | 55% | 56% | 56% | 1,0 / 1,4 |
| Prodígio | 81% | 88% | 85% | 55% | **65%** | 58% | 1,0 / 1,4 |
| Uchiha | 85% | 84% | 83% | 47% | 54% | 47% | 1,0 / 1,1 |
| Hyuuga | 83% | 89% | 77% | 56% | **64%** | 45% | 0,8 / 0,8 |
| Uzumaki | 81% | 83% | 76% | 51% | **57%** | 48% | 1,0 / 1,4 |
| Senju | 85% | 90% | 78% | 55% | **72%** | 51% | 0,3 / 0,6 |

Fora da meta no Ninja Experiente (45–55): Prodígio, Hyuuga, Uzumaki e Senju. Nada foi compensado; as alavancas estão no item 60. `check:meta`: Arcade 83% e 57% antes e depois (média das 8 origens).

## Revisão narrativa da História (tarefa historia-revisao-narrativa, 13/12/2026)

O contrato aprovado consolida o desfecho da ponte, a ordem das preliminares, a decisão de Tsunade e a despedida no Vale. Foram incorporadas três paradas à sequência, e o Rasengan passa a ser aprendido no confronto com Kabuto. A validação encontrou Sasuke manifestando o Sharingan depois da reação de Naruto quando caía cedo. A mesma regra passou a disparar uma vez, no limiar do Haku ou antes da reação na cena da queda. A migração conserva a etapa, as provisões e o moveset dos saves anteriores.

História no Aventureiro, 300 partidas com seed 2:

| Medida | Antes | Depois |
|---|---:|---:|
| Partidas concluídas | 218 de 300 (72,7%) | 256 de 300 (85,3%) |
| Nível médio, contando as derrotas | 9,5 | 9,7 |
| Quedas na Emboscada do Som | 11% | 1% |
| Quedas contra Neji | 3% | 5% |

A faixa do rebalanceamento final é 70–80%. Os valores dos inimigos foram mantidos. A duração do Domo do Jirobo fica para revisão com evidência no [GitHub #275](https://github.com/guidxsa/ninja-roleta/issues/275).

## Estrutura das cenas da História (tarefa historia-cenas, 11/12/2026)

Contrato aprovado pelo usuário. A História ganha onze capítulos com abertura, a prancha do capítulo no lugar da lista, quadros de abertura nas cenas, três passagens (funeral, o Sasuke acordando, a areia protegendo o Lee) e três quadros extras, com uma vaga de arte por cena em `public/img/cenas/historia/`. Decidido sozinho: as passagens do funeral e do Sasuke ficam no fim do arco, e a do Gaara abre a parada do confronto no Vale, para as runs salvas voltarem na mesma parada sem migração; os quadros extras saem do quadro da prancha e vão para uma faixa com os do arco já vividos, porque o do Inari fica no último quadro do capítulo e nunca apareceria. Simulação (`sim:jornada 300 2`), História no Aventureiro: 69% antes e 70% depois (variação de sorteio: as passagens não dão nada); Campanha igual.

## Issues de processo (tarefa harness-issues-111-179-223, 10/12/2026)

Issues 111, 179 e 223, com o plano aprovado pelo usuário. O `.claude/settings.json` passa a negar o `-n` do commit junto de outra letra (`-an`, `-nm`, `-anm` e parecidas), sem o padrão largo que barraria commits comuns; combinações raras continuam com o pre-push e a CI.

## Textos e docs das issues (tarefa textos-issues, 10/12/2026)

Issues 67, 69, 96, 186, 193 e 202. Decidido sozinho: a segunda ficha do Gaara passa a se chamar "Gaara (exausto)", o nome que já estava em `docs/jornada/inimigos.md`, no Livro Bingo e na luta; e a entrada antiga da Jornada, que só existia no UI Lab (`jornada.entry`), sai de vez.

## Issues visuais (tarefa visual-issues, 10/12/2026)

Issues 153, 187, 205 e 231. Decidido sozinho: a Georgia do sistema (`--shinobi-serif`) sai de todos os estilos; título, nome e rótulo vão para a fonte do HUD, e a leitura, para a do corpo, que são os papéis do guia. O menu lateral subiu de tamanho, porque a HUD é mais estreita. No aviso de ciclo do Arcade em tela pequena, o carimbo sai para o texto caber dentro do anel.

## Registro e bugs das issues (tarefa registro-e-bugs, 10/12/2026)

Issues 66, 169, 185, 209, 210 e 214. Decidido sozinho: as conquistas com um modo só (vencer a História, o infinito da Campanha, as classes) aparecem apenas no Histórico dele, e as outras, nos dois; e a ficha do Livro Bingo sem afinidade elemental perde a linha Elemento, em vez de dizer "Nenhum".

## Achados da revisão da v0.99.0 (tarefa campanha-achados, 10/12/2026)

A revisão de IA do lote chegou depois da publicação e achou seis erros de informação na Campanha, corrigidos junto com a issue 243. Decidido sozinho: com o corte de pontos do Ninja Experiente ativo, o descanso diz "Só tira o corte de pontos" no Treinar, e o evento avisa que o corte levou o ponto; a regra do corte não mudou.

## Recompensa da Campanha com o baú em destaque (tarefa campanha-recompensa, 10/12/2026)

O usuário achou o baú pequeno no PC e pediu o registro dos ganhos em outro lugar. No [estudo](https://claude.ai/artifact/XqGR4XJWN7fyBmKm6s4Ker), escolheu a opção A (registro na coluna da equipe, baú grande à direita), juntando a vitória sobre o chefe e a escolha da relíquia numa tela só. Decidido sozinho: o cartão mostra o que cada um recuperou de verdade, então quem já estava cheio não mostra nada; e a vitória sobre o chefe é salva antes da escolha.

## Paradas da Campanha com fundo em tinta sumi (tarefa campanha-sumi, 10/12/2026)

Segunda parte da direção D: as telas da Campanha fora da luta perdem o quadro com a arte e a placa, e seguem o Arcade, com a equipe fixa à esquerda. O usuário pediu artes simples em cada tipo de tela; o Codex pintou seis fundos em tinta sumi. Decidido sozinho: fora do mapa e do descanso, a equipe é só consulta, para não mudar quando a run pode ser alterada (comprar no meio de um evento mudaria as opções dele).

## Pinturas no card, na abertura e no mapa (tarefa campanha-abertura, 10/12/2026)

Jogando, o usuário não gostou das pinturas atrás das placas. No [estudo](https://claude.ai/artifact/PJqA9a27zmqotVKa9hyN2t), escolheu a direção D: paradas como no Arcade, com um fundo discreto em cada tipo de tela (PR seguinte), e as pinturas coloridas no card Continuar aventura, numa abertura de estágio em tela cheia e no cabeçalho do mapa. Decidido sozinho: a abertura volta ao retomar uma partida que ainda não fez nenhuma parada no estágio.

## Ilustrações dos estágios da Campanha (tarefa campanha-artes, 10/12/2026)

O usuário não gostou dos desenhos provisórios em SVG. O Codex gerou três opções por estágio, e o usuário escolheu a estrada vista do alto (`g1`), a vila do rio (`g2`) e a clareira com o esconderijo (`g3`). Como as pinturas já são escuras, o filtro da tarefa campanha-fundos saiu, e só a vinheta de chumbo escurece o centro, atrás da placa. O celular segue sem imagem.

## Fundos dos estágios da Campanha (tarefa campanha-fundos, 08/12/2026)

Na análise dos fundos sem ilustração, a arte provisória do estágio aparecia sem escurecer atrás das placas (só a vinheta), e o `g1` claro brigava com o chumbo; no celular, a placa ficava sobre o grafite liso. Com o "Sim, aplica" do usuário, a arte da Campanha escurece por igual no PC (brilho 0,42, saturação 0,6) com vinheta de chumbo, e o celular ganha um degradê com o tom do estágio, tirado dos provisórios. A História não muda. As ilustrações novas dos três estágios ficam para outra tarefa.

## Paradas e fim da run da Campanha em chumbo (tarefa campanha-paradas, 08/12/2026)

O usuário pediu as telas da Campanha fora da luta no pacote da identidade em chumbo e aprovou o plano com "prossiga", feito todo pelo Claude Code. Sem estudo de design: a placa segue o Espólio e o Relatório de missão do Arcade, com o carimbo em losango da Campanha (`prototype/jornada/campaignPlate.ts`). Vitória, nova tentativa, estágio concluído, ciclo, desconhecido revelado, descanso, evento e fim da run passam a usar a placa; a relíquia da elite sai do baú na mesma tela da vitória, e a de evento também vem no baú. A História não muda. De passagem, a derrota da Campanha dizia "A História acabou em"; agora diz "A Campanha acabou em". Só interface: regras, números e simulação não mudam.

## Trilhas do mapa sem cruzar (tarefa campanha-mapa-trilhas, 06/12/2026)

O usuário pediu trilhas sem cruzamento, sem volta, com os nós da mesma linha na mesma altura e de comprimento parecido. O gerador (`src/core/jornada/map.ts`) passou a ligar cada nó só à sua coluna ou à vizinha, sem cruzar; a carta perdeu o desvio fixo e ganhou uma grade com o passo entre colunas de 1,2 vez o passo entre linhas. Teste com 2000 seeds: nenhum cruzamento, toda trilha sobe uma linha e anda no máximo uma coluna. No UI Lab, a trilha mais longa (fora o chefe) tem 1,56 vez a mais curta a 360, 390, 1280 e 1920 px. Simulação `sim:jornada -- 300 2`, antes → depois: Comum 75 → 81% (Aventureiro) e 55 → 48% (Experiente); Prodígio 74 → 74% e 52 → 52%; Uchiha 73 → 69% e 46 → 46%; Hyuuga 81 → 80% e 50 → 48%. `check:meta` ok (Jornada 74% e 44%). O Comum no Aventureiro ficou 1 ponto acima da faixa nesta amostra; nada foi compensado.

## Papel e cabeçalho da Carta de Campo (tarefa campanha-mapa-papel)

O usuário escolheu o papel creme do jogo para a carta e o chumbo escuro para o cabeçalho da mesa. No acabamento da [tarefa](tarefas/campanha-mapa-papel.md), o nome do estágio ganhou a fonte HUD das placas e as escolhas abertas receberam ouro mais saturado e contorno escuro mais espesso. No UI Lab, o menor contraste entre o contorno de uma escolha e o fundo da carta passou de 5,39:1 para 8,33:1. Nos selos futuros, passou de 2,63:1 para 3,62:1, e nos descartados, de 1,38:1 para 3,18:1. O cabeçalho da Trilha da História ficou idêntico na captura a 1280 px. A tarefa foi visual e dispensou simulação de jogo.

## Coluna da mesa: lógica, carga e contraste (PR campanha-coluna, 05/12/2026)

Tarefa [campanha-coluna](tarefas/campanha-coluna.md), depois da revisão do usuário no staging. A coluna do PC ganhou uma barra de ações fixa (Árvore, Moveset, Loja); saíram o botão Ficha, os botões dentro das páginas da Ficha fixa e a loja embutida no pé da coluna (a Loja abre a tela da loja). O detector do Impeccable não abriu o navegador nesta máquina; a auditoria de contraste foi a mesma conta do WCAG na página renderizada: 12 textos abaixo do AA no mapa (abas da equipe de 1,05 a 3,7:1, rótulos dos atributos 1,95:1, o "?" 1,8:1) e 2 na janela, todos corrigidos (0 abaixo do AA). O rodapé do moveset perdeu o papel e a serra herdados da ficha da árvore. Sem regra nem número: sem simulação.
- **Decidido sozinho:** a barra mostra "Árvore" com os pontos num selo (o nome inteiro não cabia na coluna de 320px). O mapa em si espera o estudo de versões do Codex.

## Piloto da run da Campanha: mapa, Ficha e baú (PR campanha-piloto, 05/12/2026)

Tarefa [campanha-piloto](tarefas/campanha-piloto.md), a estrutura das três peças escolhidas pelo usuário no [estudo](https://claude.ai/artifact/Y3zCLwBdWFAH7Z9a6RhME9) ([decisoes.md](decisoes.md), item 56): a Mesa do estrategista (caminho A), a Ficha da equipe em 3 páginas (também na História) e o baú da relíquia do chefe e do tesouro. Contrato visual em [run-campanha.md](visual/run-campanha.md). Sem regra nem número novo: sem simulação.
- **Decidido sozinho:** a dica do nó mostra o **grupo** de inimigos possíveis do tipo de luta naquele trecho (os comuns fáceis nas primeiras linhas, as elites, o chefe), não o sorteio, que continua acontecendo ao entrar; o Desconhecido não revela nada. Saíram da tela do mapa o card "Sua run" (progresso, vitórias, maior golpe...) e a dica de jogo da coluna da direita; a dica continua na trilha da História. A loja do PC continua na coluna da esquerda (aberta no widescreen; abaixo de 1280px, um botão Loja). O apoio tem só a página Técnicas. O pager das páginas saiu do Arcade para `prototype/pager.ts`, sem mudar o que o Arcade mostra. No meio da luta, a Ficha não mostra os botões de abrir a árvore e o moveset.

## Árvore em raízes do Comum (PR arvore-raizes, 05/12/2026)

Tarefa [arvore-raizes](tarefas/arvore-raizes.md), aprovada pelo usuário depois de quatro estudos visuais (o último, [por classe](https://claude.ai/artifact/U87UAquHYTfHJ4NsnyJmq6)). A árvore do Comum na Campanha virou a árvore em raízes ([talentos.md](jornada/talentos.md#comum-campanha)); o rascunho e os núcleos saíram do código, dos dados, da tela e dos testes.
- **Dados:** o quarto nó de cada ramo saiu; o final virou o avançado; as combinações viraram encontros (pedem os dois avançados vizinhos), as assinaturas viraram confluências (pedem dois encontros) e entrou o centro, Caminho ninja (pede duas das três confluências; `requiresCount`).
- **Balanceamento (escolhido pelo usuário):** com os custos do contrato (bifurcação 1, avançado 2), o Comum foi a 89/72. O usuário escolheu a alavanca 1 (os custos de antes: bifurcação 2, avançado 3) e o corte de 1 ponto de talento no Ninja Experiente (`expertTalentCut`).
- **Decidido sozinho:** o encontro custa 3, a confluência 4 e o centro 5; o efeito do centro (+15% de dano, +10% de HP dos suportes) é provisório. O save antigo perde o rascunho e devolve os pontos do quarto nó (`withRootTree`). No UI Lab, a run de teste da Campanha passou a gastar os pontos pelo plano do bot (sem o núcleo de graça, ela caía no Ninja Experiente), e o cenário da queda no infinito segue os ciclos até o bot cair.

Simulação do Comum na Campanha (`npm run sim:jornada -- 300 2`; meta 75/50):

| | Aventureiro | Ninja Experiente |
|---|---|---|
| Antes (núcleo + rascunho) | 68% | 46% |
| Raízes, custos do contrato | 89% | 72% |
| Raízes + custos de antes | 75% | 61% |
| **Raízes + custos de antes + corte de 1 ponto** | **75%** | **55%** |

As outras classes não mudaram (prodígio 74/52, Uchiha 73/46, Hyuuga 81/50). Por ramo (`--ramos --classe=commonNinja`), no Ninja Experiente: de 38% (Clones) a 55% (Estilo da Folha); antes, de 44% a 56%.

## Peso de carga: música à parte e texturas em WebP (sem versão, 03/12/2026)

Tarefa de processo [harness-peso-carga](tarefas/harness-peso-carga.md), pedida e aprovada pelo usuário. Nenhuma tela nem regra de jogo mudou.
- **Música fora da página:** o mp3 ia em base64 dentro do HTML (606 KB que não comprimem, baixados até por quem nunca liga a música). Agora é `audio/naruto_theme.mp3`, baixado no primeiro toque em Música e guardado pelo service worker. O `pages.yml` passou a publicar `dist/audio/`.
- **Texturas em WebP:** 25 PNGs de `public/img/shinobi/` viraram WebP (`scripts/otimizar-imagens.ts`, Chromium do Playwright, qualidade 0,9, transparência preservada). Dois letreiros pequenos ficaram em PNG: o WebP não saía menor.
- **Imagens sem uso apagadas** (com a confirmação do usuário): `aro`, `eixo`, `lanterna-d`, `lanterna-e`, `marca-letreiro` e `roda-reliquia`, restos da roleta antiga sem referência no código (~1 MB).
- **Conferência:** 14 cenários do UI Lab em 1280 e 390 px, fotografados antes e depois. Nenhum pixel mudou mais que 24/255; a diferença média ficou abaixo de 1,2/255.

| Medida | Antes | Depois |
|---|---|---|
| `prototipo.html` aberto | 2218 KB | 1612 KB |
| `prototipo.html` comprimido (o que a rede baixa) | ~1038 KB | 574 KB |
| `public/img/shinobi/` | 15 MB | 1,7 MB |
| `telhado` / `mapa-paisagem` / `ponte-limpa` | 2582 / 2417 / 1671 KB | 341 / 352 / 205 KB |

## Base visual em chumbo (sem versão, 02/12/2026)

Tarefa [base-chumbo](tarefas/base-chumbo.md), com o contrato aprovado pelo usuário. Primeira do lote "identidade em todas as telas" ([estudo](https://claude.ai/artifact/KDM2gnM7sxCoMn5Wmwxfwj)). Nenhuma tela nem regra de jogo mudou.
- **Escolhas do usuário:** o papel fica só nos objetos do mundo (carta do mapa, árvore pintada, Livro Bingo, ficha de cartaz), e cada modo ganha uma forma (anel, requadro de mangá, losango de carta) no lugar de uma cor.
- **Base e resumos:** `docs/visual.md` (Materiais, Identidade por modo, Tipografia, Cartões, Acabamento, Movimento), `DESIGN.md`, `.impeccable/design.json` e `PRODUCT.md`. Os contratos de superfície ganharam a nota "a converter neste lote"; o do combate, "fora deste lote".
- **Tokens:** os tons, o filete e os recortes do piloto viraram tokens comuns em `shinobi/base.css`, e o piloto lê deles. As fotos do Arcade em 390 e 1440 px saíram iguais antes e depois, a menos do que já muda entre duas fotos do mesmo código (a citação do rodapé e o carimbo animado do fim).
- **Decidido sem o usuário:** os nomes dos tokens e o desenho do requadro de mangá (`--forma-historia`, o quadro com o pé em diagonal), que a tarefa da História pode refinar. **Exceção de agente:** neste lote o Claude faz também o visual, por pedido do usuário.

## Campo superficie no contrato de tarefa (sem versão, 30/11/2026)

Tarefa de processo [harness-superficies](tarefas/harness-superficies.md), aprovada pelo usuário:
- **Campo novo:** o contrato de tarefa ganhou o campo `superficie:` (contratos de `docs/visual/`, `base` ou `nenhuma`).
- **Conferência no `check:escopo`:** dá erro para um nome que não existe e aviso quando o diff mexe em interface sem superfície. Fica como aviso para não travar o loop das issues.
- **Processo:** delegação, revisão, a skill `revisar-visual` e o modelo de PR passam a citar o contrato visual.
- **Nomes dos modos no `AGENTS.md`:** Arcade, História e Campanha. Jornada fica só como o sistema comum e o nome de código.

## Contratos visuais por superfície (sem versão, 30/11/2026)

Tarefa [contratos-visuais](tarefas/contratos-visuais.md), com o contrato aprovado pelo usuário. Nenhuma tela nem regra de jogo mudou. O `docs/visual.md` virou a Base, com o glossário e o índice, e cada superfície ganhou um contrato em `docs/visual/`: Menus, Run do Arcade, Run da História, Run da Campanha, Combate e os componentes Roleta, Árvore de talentos, Moveset, Livro Bingo e Minigames. O texto foi reescrito com os termos atuais:
- os modos são Arcade, História e Campanha; "Roleta" e "Jornada" ficam só como nome de código;
- os caminhos são Aventureiro e Ninja Experiente;
- saíram o histórico de versões e as telas que não existem mais.

A parte visual de `docs/jornada/talentos.md` ("Na tela") foi para o contrato da árvore. Ela dizia que o PC mostra todos os ramos lado a lado; o código (`talentTree.ts`) usa abas em todas as faixas, e o contrato segue o código.

## Portão em carrossel (sem versão, 30/11/2026)

Tarefa [portao-carrossel](tarefas/portao-carrossel.md), com contrato e respostas aprovados pelo usuário. Nenhuma regra nem número de jogo mudou. Na nuvem não havia Codex, então o Claude fez o visual, como exceção desta tarefa. O usuário pediu "pasta de reserva" para as artes antigas, e o Claude decidiu sozinho três pontos:

- **Local das artes:** os pergaminhos em tinta foram para `public/reserva/portao-pergaminhos/`, e não para `public/img/reserva/`. Assim ficam fora do build sem mexer no script de build, que é processo.
- **Entrada antiga da Jornada:** o card do Caminho Ninja do cenário de laboratório `jornada.entry` perdeu a arte `modo-caminho` e cai no retrato de reserva.
- **Ficha no PC:** fica com até 34% da largura do painel no canto superior direito, onde o usuário pediu. Pode cobrir a borda do último rosto do Monte Hokage, e o `docs/visual.md` registra isso.

## Incongruências do harness (sem versão, 27/11/2026)

Tarefa de processo [harness-incongruencias](tarefas/harness-incongruencias.md), com o contrato e as opções aprovados pelo usuário. Nenhuma regra nem número de jogo mudou. A trava de balanceamento da correção automática passa a cobrir o `balance.ts` de cada modo (#51); as negações do Claude Code valem também no PowerShell e pegam as formas que escapavam (#52); a lista `PROTECTED` ganha a configuração do Codex, o `skills-lock.json` e os scripts que workflows e hooks executam (#53); os hooks do Impeccable ficam, protegidos e com o risco escrito (#54); no push, os jobs da CI se chamam `check (push)` e `meta (push)` (#55); o `check:regras` avisa da cópia de skill em `.agents/skills/` (#58); o `revisar-visual` lê os cenários do registro do lab e fotografa também em 1280 px (#68, #81).

## Classe aleatória com relíquia (27/11/2026)

Tarefa [modos-jornada](tarefas/modos-jornada.md), decisão do usuário: o card Classe aleatória da Campanha sorteia a classe entre as liberadas (e o elemento, no Comum) e **sempre** dá a relíquia do sorteio, também ao Uchiha e ao Hyuuga; o "Sortear o elemento" saiu do cardápio. Antes, só o Comum que sorteava o elemento ganhava a relíquia. Simulação nova `--aleatoria` (`npm run sim:jornada -- 300 2 --aleatoria`); os grupos padrão da guarda da meta não mudaram. Revisão em [decisoes.md](decisoes.md) (item 51).

| Modo (vitória %, 300 runs, seed 2) | Fácil | Médio | Difícil | Hardcore |
|---|---:|---:|---:|---:|
| Comum, elemento sorteado + relíquia (o "Sortear" antigo) | 90,0 | 64,0 | 38,7 | 18,7 |
| Comum escolhido no cardápio, sem relíquia | 90,0 | 63,0 | 30,7 | 14,0 |
| Uchiha escolhido | 91,0 | 69,0 | 38,0 | 14,0 |
| Uchiha sorteado + relíquia | 95,0 | 68,0 | 40,3 | 19,3 |
| Hyuuga escolhido | 98,7 | 74,3 | 37,0 | 11,7 |
| Hyuuga sorteado + relíquia | 98,0 | 79,0 | 44,3 | 12,0 |
| Classe aleatória (a mistura das três) | 95,3 | 67,3 | 43,0 | 16,3 |

## Monitores grandes (sem versão, 26/11/2026)

Na tarefa [telas-4k](tarefas/telas-4k.md), o Codex escolheu `--shell-max` de 3600px a partir de 2200 × 1200 px. A barra lateral fica fora desse limite e a escala da interface acompanha a largura e a altura. Assim, em 4K, a casca ocupa os 3538px disponíveis ao lado da barra do Portão. Em janelas maiores, o limite contém a abertura das colunas.

| Portão com perfil médio no UI Lab | Casca | Coluna de Ficha e Conquistas | Fonte do corpo |
|---|---:|---:|---:|
| 2560 × 1440, antes → depois | 1920 → 2345px | 325 → 563px | 15 → 19,2px |
| 3840 × 2160, antes → depois | 1920 → 3538px | 325 → 828px | 15 → 27px |

## Histórico detalhado e fichas do Livro Bingo (sem versão, 25/11/2026)

Tarefa `registro-fichas` (2b do plano das telas), com contrato aprovado pelo usuário. Nenhuma regra nem número de jogo mudou; as simulações saem iguais às do staging (mesma seed).

- **Dados novos**: os detalhes da run do Arcade no `runs_v1` (`runDetails`), o histórico da Jornada em `jornada_runs_v1` e o Livro Bingo da Jornada em `profile.jornadaFoes`, todos opcionais: save antigo carrega igual.
- **Decidido sozinho** (para revisar):
  - **Descrições**: 55, e não as 65 do contrato, porque o mesmo personagem nos dois modos divide uma descrição.
  - **Grau da ficha pela parada**: o grau segue o `kind` da parada. Por isso o Kimimaro da História sai comum (a luta dele no Vale do Fim é comum) e o Zabuza das Ondas sai elite (o chefe do arco é o Haku).
  - **Avatares da Jornada**: lutar com alguém ou contra alguém libera o retrato só de quem já era avatar (elenco dos arcos e personagens das conquistas). Os genéricos e as transformações ficaram de fora, para não exigir recortes novos.
  - **Fundos da Campanha**: os estágios g1, g2 e g3 usam os fundos de Ondas, Exame e Sannin. Enquanto o lote 2 não chega, a ficha usa uma vinheta da cor do arco.

## Docs do processo alinhados ao staging (processo, sem versão, 21/11/2026)

Tarefa `harness-docs` (#56, #58, #60, #61, #63), segunda das três da avaliação do processo. O usuário escolheu, nas quatro decisões, a opção recomendada:

- **Merge no staging** (#56): docs e comentários deixam de dizer que o merge é do usuário; no `staging` ele é automático, no `master` é do usuário. Nas métricas, **concluída** = PR mergeado no `staging` (o cálculo já era esse; só o texto mudou).
- **Contrato da release** (#63): a branch `feature/release-v<x.y.z>` tem contrato implícito no `check:escopo`, sem `docs/tarefas/` nem `contrato-aprovado` (o "prepara a v0.Y.0" do usuário é a aprovação); qualquer arquivo além de `CHANGELOG.md`, `changelog.d/*.md` e da versão no `package.json`/`package-lock.json` é erro. Resolve antes de 02/12/2026, quando o contrato passa a ser exigido.
- **Hotfix** (#61): a revisão cruzada é pedida, mas não trava; no `master` não há portão `revisao-cruzada` (travaria o PR permanente da release) e o merge do usuário é a garantia.
- **Skills e arquivos locais** (#58, #60): uma cópia só das skills, em `.claude/skills/`; o `.gitignore` ignora `.agents/skills/` inteiro (o Impeccable continua lá, instalado por agente). Nota ou arquivo local vai em `.git/info/exclude`. O usuário apaga as cinco cópias locais das skills do projeto em `.agents/skills/`.
- **Decidido sozinho**: nenhum número de jogo mudou; a branch de release com `CHECK_TEMA` volta à regra comum (contrato do tema), para quem quiser forçar um contrato.

## Portão e aprovações que não se abrem sozinhos (processo, sem versão, 21/11/2026)

Avaliação do processo pedida pelo usuário, que virou as issues #47 a #63; esta é a tarefa `harness-portao` (#47, #49, #57, #59, #62). Decisões do usuário nesta conversa: resolver as issues só com o Claude, porque a cota do Codex acabou (a revisão é `@claude revise` mais a leitura dele, e o portão abre com `revisao-dispensada`), e pôr tudo no staging atual, junto com a reformulação do plano A, em vez de soltar versões 0.95.z.

- **Portão pelo estado do Codex**: o Codex mantém no comentário de resumo um bloco `codex-review-state:v1` com o SHA completo do commit revisado e se sobrou achado (visto nos PRs #42, #44 e #45). O portão passou a ler esse bloco em vez da frase "Didn't find any major issues" e da comparação de horários, que deixava passar um commit enviado durante a revisão.
- **Etiquetas só do dono**: `contrato-aprovado`, `revisao-dispensada` e `correcao-automatica` só valem postas pelo dono do repositório (timeline). Barra os agentes do Actions; os locais usam a conta do usuário, então ficam pelas negações do `.claude/settings.json` (Claude) e pela regra escrita (Codex).
- **Aprovação vencida**: o `aprovacao.yml` (`pull_request_target`, sem código do PR) registra o blob do contrato quando a etiqueta entra; o `check:escopo` vence a aprovação se o contrato mudou. A CI espera o registro por até 1 minuto.
- **Decidido sozinho** (para revisar): sem o registro (etiqueta posta antes desta mudança), a aprovação conta como vencida, com o mesmo nível da falta de etiqueta (aviso até 02/12/2026); o portão avisa no PR uma vez quando o Codex comenta sem o bloco de estado; o script roda com o `node` direto (Node 24 tira os tipos), sem `npm ci`, no portão.
- **Fica para depois**: #48 (quem revisa) depende de decisão do usuário, porque os commits do Claude e do Codex local saem com o mesmo autor.

## Jornada na meta 90/65/40/15 (v0.95.0, 17/11/2026)

Item 37/38 de `decisoes.md`, pedido do usuário. Alavancas (decididas sozinho, para revisar): `difficultyMult` em `src/data/jornada/balance.ts` (História 1,26 / 1,05 / 1,04 / 1; Caminho Ninja 1,24 / 1,11 / 1,08 / 1,04), força por estágio própria do Hardcore da História (1,04 / 1,08 / 1,7 / 1,9) e ajustes de status das classes (`adjust` em `src/data/lineages.ts`): Prodígio −35 HP e −5 taijutsu (era −10 e −3), Hyuuga −8 HP e −2 taijutsu (chakra +12 mantido), Uchiha +20 HP e ninjutsu +6, genjutsu +1 (era +5 HP, +3, −1). As fixtures do UI Lab e os testes de roteiro usam a força por dificuldade neutra.

Simulação (`npm run sim:jornada -- 300 2 3`; Fácil / Médio / Difícil / Hardcore), v0.94.0 → v0.95.0: História 100/81/66/1 → 91/62/43/14; Comum 100/86/62/32 → 90/64/39/19; Prodígio 100/97/86/54 → 93/67/35/17; Uchiha 99/76/40/16 → 91/69/38/14; Hyuuga 100/96/80/40 → **99/74/37/12** (Fácil e Médio 9 pontos acima: cortar mais derrubava o Hardcore para 4%). O infinito quase não aperta: quem vence o ciclo 1 vence o 3 quase sempre.

## Inimigos novos do Caminho Ninja e Hyuuga no cânone (v0.94.0, 17/11/2026)

Itens 43 e 44 de `decisoes.md`, com as fichas aprovadas pelo usuário ([jornada/proposta-fichas.md](jornada/proposta-fichas.md)). Regras em [jornada/caminho-ninja.md](jornada/caminho-ninja.md#inimigos-novos-v0940), [jornada/personagens.md](jornada/personagens.md) e [jornada/combate.md](jornada/combate.md#turno).

- **Motor**: postura (`Boost.upkeep`, `stance`): o Byakugan liga e desliga, paga a manutenção a partir do turno seguinte e apaga sem chakra; técnica que pede fortalecimento (`requiresBoost`); dreno de chakra por golpe (`chakraDrain`, com `boosted` e a devolução `drainRefund`); escudo que devolve dano pela técnica (`reflectPct`); guarda-costas de inimigo (`protects`); lutas com regra própria no Caminho Ninja (`encounters`: vitória e roteiro pela composição) e elite rara (`rareElite`).
- **Decidido sozinho na implementação** (para revisar): o chefe do Gatō ficou só com Zōri e Waraji (sem os 2 mercenários), e Zōri 70 HP / Waraji 80 HP, samurai 48 HP e caçador da Névoa 58 HP (mais fracos que a ficha), porque a run de teste do UI Lab caía no estágio 1; a "Ordem: atacar" do Gatō virou **Pagamento extra** (cura 20 e limpa um aliado), porque o motor não tem fortalecimento de equipe; a Karasu é um lutador à parte (60 HP) com as técnicas da marionete, no lugar de uma regra nova; os Doki só lutam junto da Tayuya (não somem quando ela cai); derrubar Itachi e Kisame troca a relíquia de elite por uma rara (em vez de uma a mais); a IA liga a postura com o chakra acima de 40% e desliga abaixo de 15%; o Herdeiro do clã passa o acerto da postura à equipe por 4 turnos. Retratos: os personagens novos usam desenhos parecidos até haver os próprios.
- **Simulação** (`npm run sim:jornada -- 300 2 3`; Fácil / Médio / Difícil / Hardcore), antes → depois: Comum 100/88/59/29 → 100/86/62/32; Prodígio 100/99/85/48 → 100/97/86/54; Uchiha 100/80/50/15 → 99/76/40/16; **Hyuuga 100/97/87/51 → 100/96/80/40**; História igual (100/81/66/1). Nada compensado: o rebalanceamento para a meta 90/65/40/15 é o próximo passo.

## Roleta rápido e explosivo (v0.92.0, 17/11/2026)

Item 40 de `decisoes.md`, com a ficha aprovada pelo usuário (`docs/roleta/proposta-kits.md`). Kits de uma passiva e 2 ou 3 técnicas-chave, sem ativas, clones nem barreiras; Prodígio sem natureza; Velhinha e Ramen como força de combate; roleta de relíquia com 2 raridades vizinhas. Regras em [roleta/combate.md](roleta/combate.md#kits) e [roleta/run.md](roleta/run.md).

- **Decidido sozinho, dentro da ficha aprovada** (números calibrados pela simulação): força dos vilões por dificuldade só no Roleta (`difficultyPower` 1,3 / 1,2 / 1,12 / 1,22); Esforço +5 por 4 rodadas (+7 por 5 no nível 7); Expansão abaixo de 60% do HP; Pílula do clã ×1,5; Fera só na 1ª rodada (2 no nível 7) e Dupla 18% / 30% com a Fera / 25% depois dela no nível 7; Portões abaixo de 60 / 45 / 30 / 15% do HP; o Sharingan aceso dá metade do bônus de ataque e copia com 15 / 20 / 30%; o Byakugan aceso não dá o ×1,1; as 64 Palmas ficaram no nível 7; os números das técnicas novas e o ajuste de Mão Expandida, Presas, Folha Furacão, Lótus, Grande Bola de Fogo e Ilusão da Dor; o Ramen sorteia 2 status entre taijutsu, ninjutsu, genjutsu, resistências e speed. Os textos dos eventos Velhinha e Ramen são da base e mudaram também para o clássico (que só roda na simulação; a regra dele continua a da iniciativa).
- **Simulação** (`npm run sim:origens -- --runs 300 --seed 2`, vence o 1º ciclo, Fácil / Médio / Difícil / Hardcore; rodadas por luta no Médio), v0.90.1 → v0.92.0:

  | Origem | Antes | Depois | Rodadas |
  |---|---|---|---|
  | Comum | 94 / 65 / 34 / 24 | 90 / 64 / 40 / 18 | 6,7 → 5,4 |
  | Akimichi | 95 / 71 / 34 / 28 | 90 / 63 / 39 / 16 | 7,1 → 7,4 |
  | Inuzuka | 98 / 83 / 47 / 46 | 94 / 70 / 46 / 22 | 4,8 → 5,2 |
  | Prodígio | 96 / 76 / 51 / 29 | 93 / 70 / 43 / 18 | 5,3 → 6,2 |
  | Uchiha | 88 / 56 / 29 / 26 | 88 / 66 / 40 / 19 | 9,9 → 6,2 |
  | Hyuuga | 93 / 68 / 34 / 21 | 93 / 62 / 43 / 13 | 5,8 → 5,8 |
  | Uzumaki | 95 / 71 / 46 / 38 | 91 / 67 / 38 / 21 | 7,8 → 8,0 |
  | Senju | 96 / 74 / 51 / 44 | 93 / 59 / 38 / 13 | 7,4 → 6,7 |

  Quase tudo dentro de ±5 da meta; fora por 6 a 7 pontos (no ruído de 300 runs): Inuzuka e Uzumaki no Hardcore (22 e 21) e Senju no Médio (59). O infinito do Hardcore ficou entre 2 e 13% no ciclo 2.

## Revisão geral dos três modos (17/11/2026)

Análise de jogabilidade e balanceamento do Roleta, da História e do Caminho Ninja na v0.88.3, com as respostas do usuário. Simulação: `npm run sim:origens -- --runs 300 --seed 2` e `npm run sim:jornada -- 300 2 3`.

- **Meta nova** do bot, por origem ou classe e com ±5: 90/65/40/15 (Fácil/Médio/Difícil/Hardcore). Acabam a exceção de 50–60% dos kits complexos e o Hardcore de ~1% aceito antes.
- **Aceito em bloco** tudo o que estava "decidido sozinho, para revisar" em `decisoes.md` até a v0.88.3 (números de relíquias, Portões, kits, fichas de vilões e inimigos, árvores das quatro classes e do Naruto, roteiro da História, Levantar e Primeiros socorros, combate unificado, visual e desktop). Também ficam como estão: XP + 30 por nível, preço por estágio da loja 0,25 e os pesos atuais dos eventos.
- **Itens que saíram por estarem vencidos**: os números do Roleta e da Jornada da v0.52 à v0.88 (itens 1, 2, 21, 23, 24, 26, 27, 33, 34, 35 e 36, trocados pelo item 38), a pressão do infinito do Roleta (item 3: na v0.88.3, cerca de metade de quem vence o 1º ciclo do Hardcore cai no 2º), as sugestões não escolhidas (12), o idioma (9: commits em PT-BR, sem acentos) e os itens visuais 6, 13, 15 e 19, resumidos nos itens 30, 47 e 48.
- **Pedidos novos** (itens 39 a 48 de `decisoes.md`): Roleta rápido e explosivo, com 1 passiva e técnicas-chave; bot da Jornada; mais inimigos no Caminho Ninja; Hyuuga no cânone; suporte do prodígio; estudo de árvore nova; minijogos novos.
- Linha de base, v0.88.3 (Médio): Roleta Comum 65, Akimichi 71, Inuzuka 83, Prodígio 76, Uchiha 56, Hyuuga 68, Uzumaki 71, Senju 74 (rodadas por luta de 4,8 a 9,9); História 100/72/50/1; Caminho Ninja Comum 97/70/44/16, prodígio 96/64/34/14, Uchiha 97/70/39/15, Hyuuga 96/68/31/12.

## Bot da Jornada mais inteligente (fase 2b, sem versão, 17/11/2026)

Pedido do usuário: ensinar o bot antes do rebalanceamento para a meta nova (90/65/40/15 por classe, ±5). Só o bot mudou (`src/sim/jornadaBot.ts`, `scripts/sim-jornada.ts`); regras, números e dados ficaram iguais. O bot antigo continua em `--bot-antigo`.

- **Talentos**: plano de build no lugar do mais barato. Ramo principal até o talento final (na bifurcação, o lado com técnica de dano ou bônus de dano), a junção do vizinho que tem combinação com ele, as combinações dos dois, os níveis a mais e o resto do vizinho. Guarda ponto quando o próximo passo do plano só espera ponto; passo preso à história pula. Ramos preferidos por árvore em `BRANCH_PREFS`, medidos com `--ramos --so-ramos --classe=...` (200 runs, seed 2, este bot): Naruto Kyuubi; Comum Estilo da Folha; prodígio Punho Bêbado; Uchiha Ilusões; Hyuuga Oito Trigramas. O moveset passa a ser montado em toda run (técnicas do plano primeiro).
- **Luta, por valor esperado**: dano que tira HP, derrubar vale a ameaça do alvo por 2 turnos, controle vale o dano por turno do inimigo pelos turnos que ele perde (o mais perigoso primeiro) mais o dano a mais do protagonista nele (Linha de sombra, talentos de controle), e conta os efeitos de talentos e relíquias por golpe (atordoar do genjutsu, bloqueio do taijutsu, Medo). O peso do chakra é ~0 com o chakra cheio e sobe quando falta (Contas de meditação barateiam). Concentrar só quando a melhor técnica vale mais que duas da melhor de agora. **Defender só com limiar**: Guarda-costas com um aliado abaixo de 30% do HP (vale mais se um golpe o derrubaria) e cura ao Defender (Colete acolchoado, talentos) com o próprio HP abaixo de 45%, e só se vale mais que o melhor golpe; nada do "Defender sempre" do J4. Kit de chakra quando falta chakra para a melhor técnica; kit de HP num aliado quase caindo, com kit sobrando; clones refeitos acima do limite com bônus de clone (Pergaminho dos mil).
- **Loja**: compra kits (reanimação, HP, chakra) com o ryō que sobra, guardando o preço da relíquia mais barata; a meta de kits cresce com os espaços a mais da bolsa (Selo de cliente).
- **Decidido sozinho**: `--ramos` no Comum. Parte das runs do Comum sorteia "sem elemento" e vira prodígio; o foco num ramo do Comum caía no mais barato nessas runs. Agora elas seguem o plano preferido do prodígio (os números do `--ramos --classe=commonNinja` de antes e de depois não são comparáveis um a um).

Vitória (`npm run sim:jornada -- 300 2 3`; Fácil/Médio/Difícil/Hardcore), antes → depois:

| Run | Bot antigo | Bot novo |
|---|---|---|
| História | 100 / 72 / 50 / 1 | 100 / 83 / 72 / 2 |
| Comum | 97 / 70 / 44 / 16 | 100 / 95 / 75 / 44 |
| Prodígio | 96 / 64 / 34 / 14 | 100 / 98 / 88 / 56 |
| Uchiha | 97 / 70 / 39 / 15 | 100 / 81 / 50 / 16 |
| Hyuuga | 96 / 68 / 31 / 12 | 100 / 98 / 90 / 60 |

Infinito (vencidos do ciclo 3 no Hardcore): Comum 12 → 43%, prodígio 10 → 56%, Uchiha 10 → 14%, Hyuuga 9 → 56%.

Efeito de cada parte (300 runs, seed 2, Médio/Difícil; bot novo sem a parte): sem o plano, Comum 82/59, prodígio 66/41, Uchiha 77/54, Hyuuga 80/58, História 82/69; sem as ações, Comum 89/75, prodígio 97/85, Uchiha 77/37, Hyuuga 97/71, História 81/61; sem os kits, as classes ficam quase iguais (Comum 94/77, prodígio 98/88, Uchiha 80/46, Hyuuga 98/88) e a História cai no Difícil (81/62). O plano de talentos é o maior ganho; as ações pesam no Difícil; os kits só na História.

Builds do Naruto (`--ramos`, 300 runs, seed 2; Médio/Difícil), antes → depois: padrão 72/50 → 83/72 (padrão agora é o plano, com a Kyuubi), Clones 80/60 → 79/60, Pegadinhas 75/55 → 81/70, Laços 72/52 → 79/63, Sapos 67/43 → 78/62, Kyuubi 76/53 → 83/72, Rasengan 69/46 → 83/72; combinações: Clones+Pegadinhas 72/59 → 79/60, Pegadinhas+Laços 72/59 → 81/70, Laços+Sapos 70/46 → 68/36, Sapos+Kyuubi 65/41 → 78/62, Kyuubi+Rasengan 76/54 → 83/72. Diferença entre o melhor e o pior ramo no Difícil: 18 → 12 pontos. Kyuubi e Rasengan dão o mesmo número porque as duas raízes vêm da história: até lá, o plano compra o mais barato.

Builds por classe com o bot novo (`--ramos --so-ramos`, 200 runs; Médio/Difícil): Comum Elemento 83/64, Ferramentas 78/66, Estilo da Folha 88/66, Clones 85/59, Equipe 83/67, Determinação 82/65; prodígio Portões 91/75, Juventude 84/55, Punho Bêbado 97/83, Treino 98/79, Rivalidade 93/67, Mestre e pupilo 93/68; Uchiha Sharingan 85/57, Fogo do clã 83/62, Ilusões 88/58, Armas do clã 87/56, Orgulho do clã 85/59, Polícia do clã 84/59; Hyuuga Byakugan 80/52, Punho Suave 91/74, Rotação 88/56, Oito Trigramas 98/84, Casa principal 83/64, Casa secundária 92/71 (era a pior com o bot antigo, 74/45 depois da v0.88.3: a proteção com limiar funciona).

Relíquias que não faziam nada para o bot (`--reliquias --so=...`, 300 runs, Difícil; média de História e Comum, antes → depois): Pílulas de soldado 1,3 → 0,2; Contas de meditação 1,7 → 2,8; Pedra de chakra 9,3 → 6,0; Pergaminho dos mil 3,5 → 3,7; Selo de cliente 1,5 → 1,0; Colete acolchoado 3,0 → −0,3; Linha de sombra 1,7 → −0,8. O bot agora usa as sete quando a regra deixa, mas o valor segue dentro do ruído (±7): são fracas nos números, não só no bot (a mesma conclusão do J4 para o Defender). A tabela da loja (`src/sim/relicValues.ts`, medida com o bot antigo) não mudou.

Valor marginal de todas as relíquias (`--reliquias`, 300 runs, seed 2, Difícil; média de História e Comum). A linha de base subiu (História 50,3 → 71,7%, Comum 43,7 → 75,0%) e quase todo valor encolheu: perto do teto, sobra menos para ganhar. As de cima, antes → depois: Bolsa sem fundo 23,8 → 21,0, Lâmina de chakra 20,7 → 16,3, Encomenda do ferreiro 12,8 → 16,0, Manto de Kage 20,3 → 15,3, Carta de recomendação 17,5 → 15,3, Lótus eterna 14,0 → 15,0, Armadura samurai 18,0 → 14,2, Chapéu do Hokage 17,0 → 13,3. As que mais caíram: Pacto de sangue 17,2 → 9,2, Selo de contenção 17,7 → 8,8, Kunai do mestre 11,7 → 4,5, Frasco de toxina 11,7 → 5,2, Pergaminho de invocação 8,2 → 0,7, Caco de espelho 5,5 → 0,3. Iniciais (Médio/Difícil; sem a inicial · com ela · com a evolução), depois: Comum 93/73 · 95/75 · 99/87; prodígio 98/85 · 98/88 · 97/98; Uchiha 78/43 · 81/50 · 91/59; Hyuuga 97/80 · 98/90 · 99/90 (antes: Comum 71/40 · 70/44 · 78/54; prodígio 59/29 · 64/34 · 73/46; Uchiha 60/36 · 70/39 · 77/52; Hyuuga 65/29 · 68/31 · 70/42). A tabela completa fica na saída do comando; a tabela da loja pode ser refeita com ela depois, mas isso muda as compras do bot e as medidas de novo.

Consequência para o rebalanceamento: com o bot novo, só o Uchiha fica perto da meta no Médio e no Difícil (81/50 contra 65/40); Comum, prodígio e Hyuuga passam muito da meta em todas as dificuldades, e a História passa no Médio e no Difícil e fica abaixo no Hardcore (2 contra 15).

## Minijogos de tempo na Jornada (v0.91.0, 17/11/2026)

Pedido do usuário: mais variedade de minijogos (quase todos eram de selos). Design em [jornada/proposta-minijogos.md](jornada/proposta-minijogos.md); regra em [jornada/run.md](jornada/run.md#minijogos).

- **Decidido pelo usuário**: a dificuldade pesa nos minijogos novos. As outras quatro decisões ele deixou para a sessão ("tome a decisão mais apropriada"): os quatro ganchos de status entram; o sino entra no Time 7 e o clone na parada do Itachi e do Kisame; o mercador de mau agouro segue na Sequência; o Sem pressa liga sozinho com menos movimento.
- **Decidido sozinho** (revisar se quiser): os prêmios novos de `team7` (`rival`: +60 XP, +20 se errar; antes +40 certos) e `itachiKisame` (`chase`: +60 XP e +6 de HP máximo da equipe, +30 XP se errar; antes +50 XP e +6 de HP certos); as larguras, velocidades e janelas por dificuldade; a chance do bot (60% nos de selos, 65/60/55/50% nos de tempo); a água sem pressa com a opção Manter e a direção da onda anunciada, calibrada numa simulação própria (jogando bem: 88/78/69/50% do Fácil ao Hardcore; com só subir e descer, o Médio dava 19%). Kunai sem pressa, com uma regra simples de jogada: 76/62/44/44%. Sino sem pressa: 50% até o Difícil, 26% no Hardcore.
- Simulação (`npm run sim:jornada -- 300 2`), vitória antes → depois: História Médio 72 → 70%, Difícil 50 → 48%; Fácil e Hardcore iguais. Caminho Ninja: todas as células iguais, com variação de até 1 ponto (Prodígio Fácil 96 → 95%, Hyuuga Fácil 96 → 97%). O bot escolhe sempre a primeira opção, então o sino do Time 7 (segunda opção) não entra na simulação; a queda da História vem da parada do Itachi (prêmio médio um pouco menor) e dos treinos do Rasengan no Difícil (bot a 55%). Nada foi compensado.

## Comum de volta ao alvo depois do rascunho (v0.93.1, 17/11/2026)

Pedido do usuário: ajustar o Comum, que tinha ficado acima do alvo de 90/65/40/15 com o rascunho (99/81/50/23). Simulação: `npm run sim:jornada -- 300 2 --modo=generic:common`; as outras classes não mudam.

| Variante | Fácil / Médio / Difícil / Hardcore |
|---|---|
| v0.93.0 | 99/81/50/23 |
| Núcleo sem a raiz de graça (o Elemento traz o Nível II) | 99/80/48/22 |
| + sem troca por estágio | 99/77/47/19 |
| + pesos do sorteio menores (núcleo +1, final +1) | 99/78/48/20 |
| + sem troca e pesos menores | 99/74/49/20 |
| Ajuste da classe sem nada (era +15 HP, +4 chakra, +1 tai e nin) | 98/70/36/11 |
| Ajuste da classe pela metade (+8 HP, +2 chakra) | 98/70/37/12 |
| **Ajuste da classe sem o +1 de ataque**, e a Determinação com o +25% de XP de volta | **99/75/39/14** |

- **Aplicado:** o núcleo não dá mais a raiz do ramo (dá a técnica do estilo e a regra fraca; o Elemento traz o Nível II e a Determinação o +25% de XP, por `coreGrants`), e o ajuste da classe Comum (`jornada.hero.adjust`, aprovado na v0.65.0) perdeu o +1 de taijutsu e de ninjutsu.
- **Os números do rascunho quase não mexem na vitória:** a maior parte do ganho da v0.93.0 veio do bot escolher melhor (no rascunho e na árvore antiga com build focada, 76 a 86 no Médio), não da força do rascunho. Por isso a alavanca foi o status da classe.
- **Testado e descartado:** o final pedir 5 talentos do ramo. Com a bifurcação, cada ramo tem só 4 alcançáveis, e o final ficava impossível (o teste `todo ramo com núcleo alcança o talento final` guarda isso).
- **Fica fora do alvo:** o Médio (75 contra 65) e o Fácil (99 contra 90). Nenhuma alavanca acerta as quatro dificuldades juntas: a curva do Comum é mais íngreme que a do alvo (como no item 2 de [decisoes.md](decisoes.md)).
- **Núcleos** (`--ramos --so-ramos --classe=commonNinja`, Médio / Difícil): bot padrão 73/39, Elemento 76/48, Ferramentas 72/43, Estilo da Folha 76/47, Clones 78/52, Equipe 74/47, Determinação 75/46. Diferença no Difícil: 7,7 (v0.93.0) → **8,7**, ainda dentro da meta de até 10.

## Rascunho de talentos no Comum e bônus por técnica (v0.93.0, 17/11/2026)

Pedido do usuário: builds mais divertidas e variadas na Jornada (a rejogabilidade da História vem dos talentos). Proposta em [proposta-arvore.md](jornada/proposta-arvore.md); o usuário aprovou a direção e mandou seguir as decisões recomendadas. Fase 1: rascunho com núcleo no Comum ([talentos.md](jornada/talentos.md#rascunho-saiu)) e bônus fixo por técnica em toda a Jornada ([combate.md](jornada/combate.md#acerto-e-dano)).

Simulação: `npm run sim:jornada -- 300 2`, com `--sem-rascunho --por-golpe` para as regras de antes e `--sem-rascunho` para isolar a regra por técnica. Fácil / Médio / Difícil / Hardcore:

| Linha | v0.90.0 | Só por técnica | v0.93.0 |
|---|---|---|---|
| História | 100/72/50/1 | 100/68/42/2 | 100/68/42/2 |
| Comum | 97/70/44/16 | 98/66/41/17 | **99/81/50/23** |
| Prodígio | 96/64/34/14 | 94/58/34/11 | 94/58/34/11 |
| Uchiha | 97/70/39/15 | 97/69/38/16 | 97/69/38/16 |
| Hyuuga | 96/68/31/12 | 96/64/33/12 | 96/64/33/12 |

Builds do Comum (`--ramos --so-ramos --classe=commonNinja`, Médio / Difícil; no rascunho, a build força o núcleo do ramo; ~22% das runs viram prodígio no sorteio do elemento e jogam sem ele):

| Build | v0.90.0 | Só por técnica | v0.93.0 (núcleo) |
|---|---|---|---|
| Bot padrão | 70 / 44 (mais barato) | 66 / 41 | **81 / 50** (núcleo sorteado + pontuação) |
| Elemento | 80 / 55 | 79 / 56 | 83 / 59 |
| Ferramentas | 76 / 53 | 71 / 50 | 78 / 54 |
| Estilo da Folha | 86 / 64 | 82 / 54 | 82 / 61 |
| Clones | 83 / 54 | 80 / 50 | 85 / 62 |
| Equipe | 80 / 48 | 77 / 47 | 80 / 55 |
| Determinação | 82 / 53 | 80 / 51 | 84 / 54 |
| Diferença no Difícil | **16,6** | 9,0 | **7,7** |

- **O que funcionou:** a diferença entre o melhor e o pior estilo do Comum no Difícil caiu de 16,6 para 7,7 pontos (meta da proposta: até 10). O Estilo da Folha deixou de dominar: a regra por técnica sozinha tirou 10 pontos dele no Difícil. O bot padrão deixou de cair pela armadilha do mais barato: escolher no rascunho dá +11 no Médio.
- **Efeito colateral da regra por técnica** nas classes sem rascunho: a História perdeu 4 pontos no Médio e 8 no Difícil (o Rendan e a Shuriken das sombras têm vários golpes, e a Guarda de clones dá +2 fixo). O prodígio perdeu 6 no Médio. Uchiha e Hyuuga quase não mudaram.
- **Fora do alvo de 90/65/40/15, nada compensado:** o Comum ficou acima em todas as dificuldades (99/81/50/23). História e prodígio ficaram mais perto do alvo no Médio.
- **Decidido sozinho, para revisar:** os números dos seis núcleos (a regra fraca de cada um e a raiz dada de graça); os pesos do sorteio (núcleo +3, tag da relíquia +1, final ou combinação +2); 4 cartões a partir de 3 pontos guardados; 1 troca por estágio; o final pedindo 4 talentos do ramo; o bônus por técnica valer para o dano fixo do taijutsu e o chakra do Ritmo de luta (não para chance de efeito por golpe); a pontuação do bot (`src/sim/draftBot.ts`).
- UI Lab: a run da História no Fácil passou da seed 2 para a 1 (a 2 caiu antes do Vale do Fim com a regra nova). Cenários novos: `jornada.talents:core`, `jornada.talents:draft` e `jornada.talents:draft-held`.

## Retratos: um desenho por personagem (v0.90.0, 16/11/2026)

Pedido do usuário: melhorar os SVG pela aparência canônica e diferenciar cada personagem. Combinado com ele: aparência do anime (sem imagens no repositório), **todos** os personagens (inclusive os 18 que já tinham desenho) e genéricos parecidos com personagens da mesma origem.

- 66 desenhos em `prototype/portraits/` no lugar de 18 desenhos e um molde recolorido. O contrato dos dados (`ninja:<chave>`, `villain:<id>`) e da marcação não mudou; imagem em `public/img/` continua tendo prioridade.
- Dados: cada nomeado aponta para a chave própria (Naruto, Sasuke, Iruka, Lee, Shikamaru, Chōji, Kiba, Neji; Dosu, Zaku e Kin separados; Gaara exausto, Kabuto do Exame, cobra, Sasuke do hospital e do Vale do Fim). Formas com retrato novo: Sharingan e marca da maldição do Sasuke aliado, nível 2 do Sasuke final.
- **Decidido sozinho** (revisar se quiser): o avatar da conquista Sino na mão passou de `ninja:uzumaki` para `ninja:naruto` (o Uzumaki genérico agora é ruivo, e o prêmio é o Naruto); quem tinha escolhido esse avatar sem ter jogado de Uzumaki volta ao padrão e escolhe de novo. O Kabuto do Exame é o genin de bandana da Folha e olhos fechados, não o disfarce de ANBU. Os Irmãos Demônio do Roleta ganharam um retrato com os dois. Daichi, Hana, Mika e os genins Uchiha e Hyuuga do Caminho Ninja ganharam rosto próprio e passam a aparecer na cena.
- Sem efeito em regra ou número: nenhuma simulação. Tamanho de `dist/prototipo.html`: 1811 KB → 1833 KB.
- **Segunda rodada** (ajustes pedidos pelo usuário depois de ver a galeria): traço mais de anime no kit inteiro; refeitos o cabelo do Sasuke, a marca da maldição inicial, a bandana do Kakashi sobre o olho, Akamaru, Jiraiya, Tsunade, Shukaku, Gamabunta, a Kyuubi com as nove caudas, os braços do Kidōmaru, Sakon e Ukon, o cabelo da Tayuya, o Orochimaru e a cobra (sem busto). Sprites novos: Kakashi com o Sharingan, Neji com o Byakugan ativo, Haku sem máscara (de combate e de quimono), Zabuza sem as faixas, Gaara insano (no lugar do exausto) e a marca da maldição nível 2 do Quarteto do Som; 75 desenhos no total. **Decidido sozinho**: como os sprites novos aparecem. Não havia forma nem fase para eles, então entram como retrato de fúria, com metade do HP ou menos (`src/data/portraits.ts`), sem mexer em regra; o Haku de quimono entra na cena da floresta, que só tinha o nome. O Gaara exausto (depois do Shukaku) também usa o desenho insano, como pedido.
- **Terceira rodada**: o usuário não gostou do traço de anime da segunda. Combinado com ele: volta o traço da primeira rodada no kit (os personagens refeitos, os sprites novos e o retrato de fúria ficam) e a correção passa a ser uma **auditoria individual por imagem base**, que ele vai enviar. Preparado: pasta `prototype/lab/refs/` (fora do git e do jogo) com a lista das 75 chaves e a galeria `meta.portraits` com a referência ao lado do desenho.

## Balanceamento aprovado pelo usuário (v0.78.0 a v0.80.0, 15/11/2026)

Escolhas do usuário sobre o [diagnóstico](balanceamento/diagnostico.md), implementadas em fases. Simulação: `npm run sim:origens -- --runs 300 --seed 2 --auditoria` e `npm run sim:jornada -- 300 2 --auditoria`, vitória do bot.

- **v0.78.0 (fase 1)**: dano geral soma (G1); filtro de compatibilidade das relíquias (J4); relíquias fracas refeitas nos dois modos (J4, R3); metade do efeito de equipe nas mais fortes (J3); Pesos de treino do Roleta viram +1 de taijutsu a cada 2 vitórias (R5). Decidido sozinho: os números das relíquias refeitas (tabela em [jornada/reliquias.md](jornada/reliquias.md)).
- **v0.79.0 (fase 2)**: Portões com custo misto nos dois modos (C4): manter custa metade do chakra e 1% do HP máximo por nível do portão.
- **v0.80.0 (fase 3)**: Roleta com os kits completos do clássico nas 8 origens do sorteio (R1), adaptados ([roleta/combate.md](roleta/combate.md#kits)). Decidido sozinho: os números das técnicas que voltam na escala do Roleta (Rolo Colossal 14+3, Lótus Primária 16+3, Lótus Oculta 6+1 ×5, Tsukuyomi 20+3, 64 Palmas 5+1 ×4, Etiqueta 12+2), Olhar Hipnótico e Correntes como atordoamento sem dano, isca da Fera como +10% de esquiva, Cópia só no turno, Selamento tirando a técnica da roleta do vilão, e o bot das ativas novas.

- **v0.81.0 (fase 4)**: chefe do Roleta com 15% menos HP e 10% mais ataque (R2) e a run começando com 1 Kit médico e 1 Pílula de soldado (R4). Decidido sozinho: o bot passa a usar o Kit médico abaixo de 35% do HP ou com efeito ruim abaixo de 70%, e a Pílula quando a melhor técnica não cabe e vale 20% a mais. Médio v0.80.0 → v0.81.0: Comum 57 → 69, Akimichi 59 → 73, Inuzuka 75 → 83, prodígio 91 → 94, Uchiha 38 → 53, Hyuuga 58 → 68, Uzumaki 66 → 74, Senju 92 → 94. Difícil: Comum 29 → 39, Akimichi 23 → 37, Uchiha 15 → 21, Hyuuga 28 → 35. Hardcore: Comum 16 → 25, Uchiha 6 → 15, Senju 59 → 70. O chefe dura 1 a 2 rodadas a menos (Comum 12,7 → 11,2) e os itens usados por luta contra ele sobem de ~0,2 para 0,4–1,3.

- **v0.82.0 (fase 5)**: Jornada e História. H1, força por estágio da História (`storyStageStrength`); J5, XP 100 + 30 por nível (era + 40); H2, Shuriken das sombras +25% por nível (era 20%) e Harem no Jutsu com 60% de atordoar (era 50%); H3, +20 ryō em cada cena presenciada do 3º estágio; J6, bot da loja novo na simulação (tratamento abaixo de 50% do HP, relíquia pelo valor marginal medido em `src/sim/relicValues.ts`, uma atualização da prateleira quando nada vale, e o baú do chefe pela mesma regra). Decidido sozinho: a regra do bot e a força por estágio **1,15 / 1,2 / 1,7 / 1,9** (proposta; o ponto de partida 0,9 / 0,95 / 1,25 / 1,3 deixava a História em 100/100/95/58).
  - Isolando cada mudança (sem `--auditoria`, Médio do Comum no Caminho Ninja, que não tem força por estágio): v0.81.0 81%; só o XP + 30, 89%; só o bot novo, 90%; os dois, 91%. Ou seja, o XP mais barato e o bot que compra melhor sobem o jogo inteiro em ~8 a 10 pontos cada, sem somar por completo.
  - História com o XP + 30 e o bot novo, por força por estágio (Fácil / Médio / Difícil / Hardcore): 0,9 / 0,95 / 1,25 / 1,3 → 100/100/95/58; 1,0 / 1,05 / 1,7 / 1,9 → 100/98/73/19; 1,1 / 1,15 / 1,4 / 1,5 → 100/87/38/5; **1,15 / 1,2 / 1,7 / 1,9 → 100/74/20/2**; 1,2 / 1,2 / 1,7 / 1,9 → 100/70/8/3; 1,25 / 1,3 / 1,5 / 1,6 → 100/39/4/0. As derrotas ficam quase todas nos estágios 1 e 2 (Haku, Trio da Chuva, Neji); os estágios 3 e 4 quase não pesam (1,4 → 2,0 neles muda ~4 pontos no Médio).
  - Resultado final, v0.81.0 → v0.82.0 (Fácil / Médio / Difícil / Hardcore): História 100/99/70/15 → **100/74/20/2**; Comum 99/81/52/14 → 100/90/66/29; prodígio 100/92/63/16 → 100/94/68/28; Uchiha 99/74/35/11 → 99/81/45/11; Hyuuga 99/83/43/14 → 100/88/53/22.
  - Preço da loja por estágio (J6): 0,25 → 0,15 (medido, não aplicado) dá ~0,4 a 0,6 compra a mais nos estágios 2 e 3 do Comum e muda a vitória em 0 a 4 pontos.
  - Valor marginal das relíquias refeitas na v0.78.0 (pontos no Difícil, linha de base → v0.79.0): Armadura samurai 30,8 → 20,5; Manto de Kage 23,4 → 20,1; Cabaça de areia 18,0 → 10,1; Lótus eterna 19,3 → 15,8; Amuleto da longevidade 14,5 → 10,6; Diário do mestre 0,8 → 9,5; Frasco de toxina 0,0 → 5,9; Sino do mercador 1,1 → 4,3; Incenso dos sonhos 0,6 → 4,1; Bolsa reforçada 0,6 → 3,4; Cobertor de campanha 0,5 → 2,9; Colete acolchoado −0,1 → −0,8 e Linha de sombra 0,0 → −0,9 seguem sem valor para o bot (ele não usa Defender nem joga para atordoar).

- **v0.83.0 (fase 6, parte 1)**: C3, a evolução da relíquia inicial vem garantida entre as 3 opções do 1º chefe (antes 50%). Médio v0.82.0 → v0.83.0: Comum 90 → 91, prodígio 94 → 93, Uchiha 81 → 82, Hyuuga 88 → 88; História igual (74%). O bot quase não muda porque escolhe pelo valor medido e as evoluções não estão na tabela dele (valem o padrão, 3).

- **v0.84.0 (fase 6, parte 2)**: C2, árvore do Comum refeita no molde do Naruto, a pedido do usuário (mais ramos, conexões entre ramos, combos fortes; custo total acima do que a run rende): seis ramos em anel (Elemento, Ferramentas, Estilo da Folha, Clones, Equipe, Determinação), bifurcação e talento final em cada, seis combinações e três assinaturas ([talentos.md](jornada/talentos.md#comum-campanha)). Decidido sozinho: todos os nós e números (o usuário aprovou o desenho e pediu para seguir). Builds (`--ramos --classe=commonNinja`, 300 runs, Médio / Difícil): padrão 91 / 64; Elemento 91 / 66; Ferramentas 91 / 63; **Estilo da Folha 95 / 78**; Clones 93 / 59; Equipe 93 / 68; Determinação 92 / 67; diferença entre ramos 4,6 / 18,7 pontos. Primeira medição, antes do ajuste: Clones 87 / 51 e Estilo da Folha 96 / 80 (29 pontos no Difícil); ajustei os meus próprios números (Kawarimi 12%, Multiclones começa com 1 clone, Ilusão perfeita −25%, Mestre das armadilhas +40%, Bolsa ninja +5 de chakra, Treino básico +1, Reflexos 6%, Furacão +15% e Combo +7% por golpe). O Estilo da Folha segue na frente porque o Furacão (2 golpes sem chakra) pesa no começo da run.

- **v0.85.0 (fase 6, parte 3)**: C2, árvore do prodígio refeita no molde do Comum, com nomes genéricos a pedido do usuário (o prodígio não é um personagem da obra): seis ramos em anel (Portões, Juventude, Punho Bêbado, Treino, Rivalidade, Mestre e pupilo), seis combinações e três assinaturas ([talentos.md](jornada/talentos.md#prodígio-campanha)). Decidido sozinho: os números. Builds (`--ramos --classe=prodigy`, Médio / Difícil), 1ª medição → final: Portões 92/69 → 92/68; Juventude 96/66 → 96/67; Punho Bêbado **97/93** → 97/76; Treino 90/55 → 90/55; Rivalidade 89/55 → 90/59; Mestre e pupilo 94/63 → 93/61; diferença entre ramos 8/38 → 7/22. O Punho Bêbado saiu da raiz (1 ponto, 3 golpes sem chakra logo no começo) para a junção; isso derrubou o bot padrão, que compra o mais barato, de 96/83 para **85/50** (cai no chefe final): o prodígio sem build ficou mais difícil.

- **v0.86.0 (fase 6, parte 4)**: C2, árvore do Uchiha refeita no molde do Comum (seis ramos em anel, combinações e assinaturas; [talentos.md](jornada/talentos.md#uchiha-campanha)), com a técnica nova Shuriken giratória. A pedido do usuário, saiu o **easter egg do Sasuke** (ramo Raio com o Chidori, conquista `j_sasukeEgg`, ramo Sasuke e o visual do Sasuke na preparação): o Sasuke vai ganhar a própria História; o avatar fica para quem já tinha a conquista. Decidido sozinho: os números. Builds (`--ramos --classe=uchihaNinja`, Médio / Difícil), 1ª medição → final: Sharingan 84/44 → 83/39; Fogo 89/58 → 88/54; Ilusões 74/36 → 74/36; **Armas 96/87** → 87/60 (a Shuriken giratória saiu da raiz para a junção, como o Punho Bêbado); Orgulho 78/36 → 75/36; Polícia 78/37 → 78/41; diferença entre ramos 22/51 → 14/24; bot padrão 81/42 → 85/47. O Uchiha segue o mais fraco no Difícil; as Ilusões caem na elite do 1º estágio.

- **v0.87.0 (fase 6, parte 5)**: C2 e C4, Hyuuga reformulado no molde do Comum: seis ramos (Byakugan, Punho Suave, Rotação, Oito Trigramas, Casa principal, Casa secundária), com as duas casas se excluindo pela raiz a pedido do usuário (o Hyuuga nasce numa só), sete combinações e três assinaturas ([talentos.md](jornada/talentos.md#hyuuga-campanha)). Mecânica nova de proteger aliados (Guardião, Guarda-costas). Decidido sozinho: os números. Builds (`--ramos --classe=hyuugaNinja`, Médio / Difícil), 1ª medição → final: Byakugan 81/45 → 81/40; Punho Suave 78/40 → 76/41; Rotação 73/34 → 75/43; **Oito Trigramas 96/83** → 91/64 (as 64 Palmas saíram da bifurcação para a junção, e as 128 para o nó extra); Casa principal 77/46 → 82/49; Casa secundária 71/33 → 78/40; diferença entre ramos 24/50 → 16/24; bot padrão 88/54 → **78/43** (cai no chefe final).

- **v0.87.1** (pedido do usuário): o Prodígio do Caminho Ninja não tem natureza, nem a silenciosa. O sorteio à parte continua (a seed dá as mesmas naturezas aos suportes) e saves de antes perdem o elemento do Prodígio. Decidido sozinho: a natureza silenciosa do Hyuuga e dos suportes sai do nome ("Kenta (Água)") e da revelação e fica só na Ficha, com o chip tracejado do Roleta. Simulação (`npm run sim:jornada -- 300 2`, Prodígio, Fácil/Médio/Difícil/Hardcore): 100/85/50/15 → 100/85/50/15; o elemento do lutador só pesa contra barreiras desde a v0.77.0 e o Prodígio só bate de taijutsu.

- **v0.88.0** (diagnóstico 2, J1 e J2, escolhidos pelo usuário): o Difícil da História ganha força própria nos estágios 1 e 2 (1,15 / 1,2 → 1,05 / 1,1; `storyStageStrengthBy`) e o estágio 3 troca HP por ataque (perfil HP ×0,65, ataque ×2,3 sobre o ×1,7; `storyStageShape`). Varredura do Difícil só com o J1 (300 runs, seed 2): 1,15/1,2 20%, 1,1/1,15 29%, 1,1/1,1 44%, 1,05/1,1 54%, 1,0/1,05 70%. Perfil do estágio 3 (Médio, rodadas por luta e dano recebido por rodada): hoje 21,3 e 6,3; HP ×0,65 e ataque ×1,3, 7,2 e 8,7; ataque ×2,3, 8,2 e 14,1; ataque ×3, 7,9 e 18,7 (só baixar o HP encurta a luta sem dar risco). História (Fácil/Médio/Difícil/Hardcore, `npm run sim:jornada -- 300 2 --modo=canon`): 100/74/20/2 → **100/72/50/1**; o estágio 3 do Médio foi de 21,3 para 8,2 rodadas e de 6,3 para 14,1 de dano recebido. O Caminho Ninja não muda.

- **v0.88.1** (diagnóstico 2, J3, escolhido pelo usuário): força por estágio no Caminho Ninja (`genericStageStrength`), 0,95 / 1,05 / 1,25. Varredura (300 runs, seed 2; Médio de Comum/Prodígio/Uchiha/Hyuuga, depois Difícil): 1/1/1 89/85/85/78, 60/50/47/43; 1,0/1,05/1,15 79/73/71/66, 48/36/35/29; 1,0/1,1/1,2 73/59/67/56, 35/30/34/24; **0,95/1,05/1,25 70/64/70/61, 44/34/39/32**; 1,0/1,05/1,25 68/57/67/57, 38/28/31/25; 1,0/1,15/1,4 51/44/50/42. Seed 3 com a escolhida: Médio 74/62/70/60, Difícil 47/37/36/39. Fácil 96–97%, Hardcore 12–16% (o Comum 28 → 16). O chefe final vira a parede (22 a 32% das runs no Médio); no estágio 3 do Comum, Médio, as lutas vão de 3,0 para 4,1 rodadas e o dano recebido de 19 para 26 por rodada. A História não muda.

- **v0.88.2** (diagnóstico 2, R1 e J5/J6, aprovados pelo usuário). **Roleta** (`npm run sim:origens -- --runs 300 --seed 2`; Fácil/Médio/Difícil/Hardcore): Olhar Hipnótico 6 → 3 de chakra (Uchiha 89/43/20/15 → 88/56/29/26; testados também o Sharingan 2 + manutenção 1, 95/62/32/27, e os dois juntos, 94/74/42/33); Folha Furacão com 1 golpe de 9 no lugar de 2 de 6 (Prodígio 98/93/78/67 → 96/76/51/29; testados sem a Juventude, 99/92/74/57; Portões mais fracos, 98/90/71/59; taijutsu 13, 99/82/56/33); Senju sem a Vontade do Fogo extra, a passiva Herdeiro do fundador (99/91/72/64 → 96/74/51/44; a Força vital mais fraca não mudava nada). As outras origens não mudaram; o Médio do Roleta vai de 56 (Uchiha) a 83% (Inuzuka). **Jornada**: a inicial do Hyuuga troca o desconto de chakra no Byakugan (inútil: ele entra com 97–99% do chakra) por crítico: Pergaminho do Punho Suave +15% e +5% de crítico; Oito Trigramas +25%, +10% de crítico e 4% de esquiva. Vitória sem a inicial · com ela · com a evolução (`--iniciais`, 300 runs): Médio 63 · 61 · 66 → 63 · 67 · 68; Difícil 29 · 32 · 34 → 29 · 31 · 41 (a evolução vale +12). Testado e descartado: só dano no Punho Suave (×1,2 / ×1,35), que não mudava nada. Hyuuga no Caminho Ninja: 97/61/32/12 → 96/67/31/12.

- **J4, experimento sem versão** (diagnóstico 2, pedido do usuário: ensinar o bot antes de mexer nas árvores). O bot passou a Defender quando um talento fazia valer (Guarda-costas com aliado abaixo de 50%; cura ao Defender com o próprio HP abaixo de 45%), a contar o atordoar e o Medo de talentos (`genjutsuStunChance`, `fearOnHit`) e a refazer clones com talento de clone. Builds por ramo (`--ramos --classe=...`, 300 runs, seed 2; Médio, antes → depois): Casa secundária 64 → 45, Orgulho do clã 59 → 49, Ilusões 63 → 58, Polícia do clã 64 → 58, Clones 75 → 74, Treino 77 → 74; os ramos de técnica quase não mudaram (Punho Bêbado 98 → 97, Armas do clã 92 → 91, Oito Trigramas 87 → 84). Conclusão: Defender perde um turno de dano por pouco (cura de 5 a 8% e a resistência inteira contra um golpe), então os ramos que dependem disso são fracos nos números, não só no bot. A mudança da IA foi desfeita; o J4 volta para as árvores (bônus na raiz).

- **v0.88.3** (diagnóstico 2, J4, escolhido pelo usuário: bônus mais fundo). Bônus no nó de junção (3º nível) dos ramos fracos das quatro classes do Caminho Ninja: Nível III, Bolsa ninja, Multiclones (Comum); Mestre do taijutsu, Espírito de rival, Aula prática (prodígio); Leitura de movimento, Mestre das ilusões, Olhar frio, Disciplina do clã (Uchiha); Olhos que tudo veem, Tenketsu, Paredão de vácuo, Lealdade (Hyuuga); números em [talentos.md](jornada/talentos.md). Primeiro teste, o bônus na raiz (1º nível): os ramos fracos subiam 8 a 15 pontos, mas o bot padrão, que compra o mais barato, subia ~10 em todas as classes (Comum 70 → 85 no Médio) e desfazia o J3. No 3º nível o bot padrão não muda. Bônus leve (metade): ramos fracos +3 a +10. Bônus forte, o escolhido (`--ramos --classe=...`, 300 runs, seed 2; Médio/Difícil, antes → depois): Elemento 72/49 → 80/55, Ferramentas 70/44 → 76/53, Clones 75/45 → 83/54, Treino 77/40 → 89/57, Rivalidade 74/43 → 84/56, Mestre e pupilo 73/47 → 86/56, Sharingan 64/31 → 70/39, Ilusões 63/26 → 79/38, Orgulho 59/29 → 75/38, Polícia 64/32 → 68/39, Byakugan 66/32 → 76/42, Punho Suave 58/29 → 66/37, Rotação 61/33 → 70/36, Casa secundária 64/30 → 74/45. Diferença entre ramos no Difícil: Comum 20 → 17, prodígio 45 → 29, Uchiha 36 → 24, Hyuuga 29 → 22 (alvo 15 não atingido: os ramos dominantes, sobretudo o Punho Bêbado com 98/85, seguem muito à frente). Simulação padrão sem mudança. Decidido sozinho: o texto da Bolsa ninja dizia +3 de chakra e o dado é +5; o texto passou a dizer +5.

Roleta, vitória por origem (Fácil / Médio / Difícil / Hardcore), até a v0.80.0:

| Origem | Linha de base | v0.78.0 | v0.79.0 | v0.80.0 |
|---|---|---|---|---|
| Comum | 83 / 48 / 16 / 12 | 79 / 55 / 20 / 11 | 79 / 54 / 19 / 12 | 89 / 57 / 29 / 16 |
| Akimichi | 94 / 72 / 44 / 30 | 92 / 74 / 41 / 35 | 92 / 73 / 42 / 33 | 92 / **59** / **23** / **13** |
| Inuzuka | 94 / 70 / 35 / 28 | 96 / 73 / 44 / 31 | 96 / 74 / 49 / 36 | 95 / 75 / 44 / 39 |
| Prodígio | 98 / 87 / 62 / 52 | 99 / 87 / 60 / 48 | 98 / 91 / 66 / 52 | 98 / 91 / 64 / 47 |
| Uchiha | 80 / 34 / 10 / 10 | 83 / 41 / 12 / 5 | 82 / 42 / 11 / 6 | 85 / 38 / 15 / 6 |
| Hyuuga | 79 / 43 / 12 / 6 | 80 / 47 / 13 / 14 | 81 / 46 / 13 / 10 | 89 / 58 / 28 / 15 |
| Uzumaki | 91 / 65 / 37 / 29 | 94 / 65 / 38 / 24 | 95 / 67 / 33 / 29 | 90 / 66 / 41 / 31 |
| Senju | 97 / 85 / 67 / 53 | 98 / 88 / 68 / 53 | 99 / 87 / 67 / 52 | 98 / 92 / 71 / 59 |

Jornada, vitória (Fácil / Médio / Difícil / Hardcore), linha de base → v0.79.0 (a v0.80.0 não mexe na Jornada): História 100/97/68/12 → 100/99/70/15; Comum 99/80/53/13 → 99/81/52/14; prodígio 100/89/49/12 → 100/92/63/16 (Portões com custo misto); Uchiha 99/74/34/11 → 99/74/35/11; Hyuuga 99/81/43/12 → 99/83/43/14.

Leitura: o Akimichi caiu muito com o Corpo pesado pela razão de peso (perde força contra vilões de HP alto, como os chefes) e a Expansão sem a resistência a mais; o Hyuuga e o Comum subiram (Byakugan longo, Esforço com mais usos, Nunca desistir); o Uchiha segue abaixo do alvo. Nada foi compensado: vai para [decisoes.md](decisoes.md).

## Frentes combinadas (itens 5 a 9)

Combinado em 31/10/2026 (brainstorm com o usuário). Os números são rascunho: a simulação decide e o usuário faz o ajuste fino. Cada frente vira uma versão própria.

5. **Kit do prodígio (v0.34.0, feito em parte)**: entraram Folha Furacão (nível 1), Lótus Primária presa aos Portões (nível 4), Punho Bêbado (nível 4) e Lótus Oculta com o 3º portão (nível 7); a Lótus Primaveril e o Redemoinho saíram. **Ficou de fora: Pesos de treino como ativa do prodígio** (+3 de speed e +2 de taijutsu ao tirar), porque conflita com o item Pesos de treino que já existe; decidir com o usuário como os dois convivem. Os kits de níveis 4/7 das outras origens ficam para a árvore de talentos da Jornada (item 7); o combate rico vai para lá, e o Roleta será simplificado (item 8).
6. **Hyuuga**: sem técnica nova no nível 1. O kit é taijutsu básico + Selo dos Pontos Vitais (só com o Byakugan); a identidade é abrir o olho. A **Palma do Vácuo** (taijutsu de distância, só com o Byakugan) fica para a **árvore de talentos da Jornada** (item 7).
7. **Modo Jornada (v0.35.0, feito em parte)**: tela inicial com a escolha de modo; **História do Naruto completa** (3 estágios lineares, confrontos do mangá, Sasuke no Vale do Fim como chefe final), com motor de combate de equipe próprio (`src/core/jornada/`, até 3 × 3, só o protagonista controlado), tela de batalha nova com animação por evento, árvore de talentos do Naruto (Clones, Kyuubi no lugar do Modo Sennin, Rasengan), relíquias com tiers, ryō, mercador, descanso, tesouro, eventos com minijogos (memória, selos, jokenpô), run salva no aparelho e conquistas na categoria Jornada. Decisões tomadas sozinho e registradas nos docs (o usuário revisa): a Sakura é tática, não médica (mangá antes do timeskip); as paradas entre os confrontos, os inimigos genéricos, as relíquias e os números. **v0.36.0: Caminho Ninja** com mapa ramificado de 12 linhas (`src/core/jornada/map.ts`), desconhecido, chefe sorteado por estágio, classe Comum com elemento sorteado (sem elemento = prodígio, 20%), árvores do Comum e do prodígio, suportes genéricos (Daichi e Hana) e eventos genéricos; Uchiha e Hyuuga aparecem com cadeado (as conquistas que os liberam já contam). Decidido sozinho na v0.36.0: chefes do Caminho Ninja lutam sozinhos (Zabuza ou Haku, Gaara ou Neji, Orochimaru ou Kimimaro); 3 primeiras linhas com lutas leves; mapa de 12 linhas. Simulação do Caminho Ninja (Comum, 1000 runs, seed 2): Fácil 100%, Médio 40%, Difícil e Hardcore 5% — o bot escolhe caminho de forma simples; alvo a combinar. **v0.37.0**: Uchiha (fogo fixo + segundo elemento sorteado, Sharingan, ramos Sharingan/Fogo/Ilusões) e Hyuuga (Byakugan, Punho Suave, Rotação com a Palma do Vácuo) liberados pelas conquistas; versões suporte (Ren Uchiha, Mio Hyuuga) entram no sorteio de parceiros; easter egg do Sasuke (Uchiha com raio aprende o Chidori → conquista secreta libera o ramo Sasuke e o visual). Simulação (500 runs, seed 2, Médio): Comum 37%, Uchiha 46%, Hyuuga 52%. **v0.37.1**: as runs passam a se chamar **História** (ids internos seguem `canon`) e **Caminho Ninja** (`generic`); relíquias com texto genérico, 22 novas com ganchos novos (`xpMult`, `shopDiscount`, `grant.ryo`, `grant.talentPoints`), ícone por relíquia e barra/painel na tela; simulação quase igual (História 77 → 78% no Médio; Caminho Ninja ±1). **v0.39.0**: protagonista caído não encerra a run (suportes de pé levantam, até 3 vezes por luta: `combat.supportRevivesPerFight`, limite decidido sozinho para evitar laço de cair e levantar sem o jogador agir); equipe de resgate no estágio 3; nome do jogador no perfil (`playerName`). Simulação (1000 runs, seed 2), Médio antes → depois: História 79 → 78%, Comum 37 → 43%, Uchiha 45 → 52%, Hyuuga 50 → 54%; Difícil: História 6 → 5%, Comum 3 → 5%, Uchiha 4 → 7%, Hyuuga 7 → 9%. A História quase não muda porque muitas lutas dela são solo. **v0.40.0**: relíquias com as classificações do pedido do usuário, 94 no total, elite deixa relíquia nos dois modos, inicial por personagem e evolução (`relics.starterEvolveChance` 50%, decidido sozinho; pesos do tesouro 40/35/25, preços 40/60/90/70). Simulação (1000 runs, seed 2), Médio v0.39.0 → v0.40.0: História 78 → 85%, Comum 43 → 41%, Uchiha 52 → 54%, Hyuuga 54 → 56%; Difícil: História 5 → 12%, Comum 5 → 5%, Uchiha 7 → 8%, Hyuuga 9 → 10%. A História sobe mais porque o bot passa por todas as 7 elites; no mapa, ele só entra em elite com HP alto. **v0.41.0**: árvore do Naruto com 6 ramos e bifurcações, níveis de talento em todas as classes (decidido com o usuário: a maioria é única, sobem principalmente técnicas), tela nova da árvore por classe e mapa aprimorado. Ramos, nós novos e números decididos sozinho, o usuário revisa. Simulação (1000 runs, seed 2), Médio v0.40.0 → v0.41.0: História 85 → 91%, Comum 41 → 40%, Uchiha 54 → 49%, Hyuuga 56 → 52%; Difícil: História 12 → 30%, Comum 5 → 5%, Uchiha 8 → 5%, Hyuuga 10 → 9%. Antes da v0.39.0 (Médio/Difícil): História 79/6, Comum 37/3, Uchiha 45/4, Hyuuga 50/7. A História ficou bem mais fácil para o bot: decidir com o usuário se compensa; alavancas: levantar com menos HP, menos ponto de talento na elite, força dos inimigos. Nada foi compensado. **v0.42.0** (pedido do usuário): custo de HP de técnica visível na hora (era cobrado, mas a barra só pulava no fim da animação); ativas de classe não gastam o turno, uma por turno, e o fortalecimento conta o turno da ativação; Portões em 5 níveis canônicos (Abertura, Descanso, Vida, Dor, Limite), acumulativos, uma troca por turno (subir, descer, fechar) sem renovar o tempo, desgaste por turno no lugar do custo na abertura; dano dos botões com talentos, níveis e portão; botões simples nos dois modos. Decidido sozinho (o usuário revisa): números dos portões (×1,15 a ×1,68, desgaste de 2% a 8% por turno), 4 turnos abertos, espera 3 ao fechar, desgaste não derruba, o talento Portão da Vida libera até o 3º e a Lótus Oculta até o 5º. Simulação (1000 runs, seed 2; nova linha do prodígio), Médio antes → depois: História 91 → 98%, Comum 40 → 69%, prodígio 68 → 91%, Uchiha 49 → 76%, Hyuuga 52 → 84%; Difícil: História 30 → 65%, Comum 5 → 19%, prodígio 16 → 56%, Uchiha 5 → 22%, Hyuuga 9 → 31%. O salto vem quase todo da regra das ativas grátis: o bot gastava muitos turnos refazendo clones e fortalecimentos (com espera 2 nos clones, quase nada muda: História 98%, Comum 67%). Nada foi compensado: decidir com o usuário (alavancas: força dos inimigos da Jornada, chakra/espera das ativas, clones com menos chance de segurar o golpe, números dos portões). **v0.43.0** (pedido do usuário): botão do Portão da Vila volta ao menu sem recarregar (Roleta: run abandonada; Jornada: salva no começo da parada) e Ficha só com run; Ficha da equipe na Jornada; moveset com o tema da classe; recuperação depois da vitória vira configuração da run pela dificuldade (`run.afterWinRecovery`: Fácil 35%, Médio 25%, Difícil 20%, Hardcore 15%, decidido com o usuário); relíquias iniciais narrativas sem a recuperação (Bandana do Iruka, Manual da Academia, Macacão verde, Leque do clã, Pergaminho do Punho Suave; evoluções Colar do Primeiro Hokage, Colete de chunin, Macacão da Juventude, Brasão Uchiha, Pergaminho dos Oito Trigramas; a relíquia de chefe da Vontade do Fogo virou Talismã da Vontade do Fogo; `RELIC_RENAMES` migra saves e coleção); o Comum escolhe o elemento (ou o prodígio) ou sorteia e ganha uma relíquia comum; Hyuuga sem elemento; suportes com classe sorteada entre as liberadas (pode repetir a do protagonista), ficha e nome sorteados (fichas novas Kaede Uchiha e Sei Hyuuga). Decidido sozinho (o usuário revisa): os efeitos e números das iniciais e evoluções, as listas de nomes, as duas fichas novas e o prodígio dentro da escolha. Simulação (1000 runs, seed 2), Médio/Difícil/Hardcore antes → depois: História 98/65/65 → 98/69/60, Comum 69/19/19 → 79/28/26, prodígio 91/56/56 → 92/59/56, Uchiha 76/22/22 → 75/19/16, Hyuuga 84/31/31 → 85/35/30. O Comum sobe com a relíquia do sorteio e o Manual (XP); o Hardcore agora se separa do Difícil pela recuperação menor. Nada foi compensado. **v0.44.0** (pedido do usuário): **modo infinito só no Caminho Ninja** (a História termina no Vale do Fim): depois do 3º chefe, segue para o ciclo 2, 3... de volta ao estágio 1 com chefes e mapa novos, mantendo tudo, e os inimigos × (1 + `infinite.enemyPerCycle` × ciclo), somando (decidido com o usuário; fatia 0,4 de rascunho); **árvore completa vira ryō**, 30 por ponto (decidido com o usuário); recorde no perfil e conquistas dos ciclos 2, 3 e 5. Decidido sozinho (o usuário revisa): a continuação fica salva na vitória (fechar o app não perde o ciclo); a Vontade do Fogo volta ao mínimo da dificuldade a cada ciclo; marcas dos eventos limpas e contas da run somando; ryō convertido sem o multiplicador; a run guarda as conquistas que liberam nós da árvore (`unlocks`) para o core saber se a árvore fechou; nomes das conquistas e o ícone do ciclo. O 1º ciclo não muda na simulação (a árvore quase nunca fecha nele). Curva do infinito (`npm run sim:jornada -- 60 2 8`, Médio/Difícil, fração das runs que vence cada ciclo; C1 = 1º ciclo): fatia **0,4**: Comum C2 75% · C5 60% · C8 12% (Difícil C2 15%), prodígio C2 82% · C5 73% · C8 27% (Difícil 48%), Uchiha C2 50% · C5 22% · C8 3% (Difícil 8%), Hyuuga C2 57% · C5 33% · C8 3% (Difícil 13%); fatia **0,7**: Comum C2 50% · C3 22% (Difícil 8%), prodígio C2 58% · C3 33% (Difícil 13%), Uchiha C2 23% (Difícil 0%), Hyuuga C2 23% (Difícil 7%); fatia **1,0** (100 runs): Comum C2 12%, prodígio 21%, Uchiha 2%, Hyuuga 7%. Com 0,4 quem vence o 1º ciclo no Médio vai longe (o nível continua subindo); decidir com o usuário a fatia e se Uchiha/Hyuuga, que caem mais rápido, pedem ajuste. **Falta**: versão suporte do prodígio, mais easter eggs e sprites. Simulação da História (`npm run sim:jornada`, 1000 runs, seed 2): Fácil 100%, Médio 74%, Difícil 4%, Hardcore 4%; v0.35.1 (Tigela do Ichiraku cura também quem ficou fora da luta, estágio vencido restaura tudo): Médio 78%, Difícil e Hardcore 6% (igual ao Difícil: os inimigos da Jornada não têm passiva hardcore). Alvo a combinar com o usuário. Tudo em [docs/jornada/README.md](jornada/README.md).
8. **Roleta enxuto (detalhado com o usuário em 05/11/2026; v0.45.0 a v0.47.0)**: o Roleta vira o modo rápido, simples e direto; a carga complexa fica na Jornada. Decidido com o usuário:
   - **Run**: lutas sorteadas por categoria de vilão (genin → chunin → jounin → chefe) num ciclo curto, infinito (depois do chefe volta ao genin com os vilões mais fortes); sem blocos, exame chunin nem lore; eventos pré-luta diretos (saem guru, Lição do clã e o foco elemental); mais vilões no sorteio (fichas vindas dos inimigos da Jornada).
   - **Progressão**: técnicas sobem sozinhas com o nível (acabam os upgrades à escolha, a fatia "Nova técnica" e o Pergaminho de técnica); 1 técnica por elemento (sem linhas I–IV); recompensa direta depois de toda luta (Status, XP, Item, Relíquia, Cura); invocações e itens permanentes (Ferramenta ninja, amuletos, Pesos de treino com a mecânica de hoje) viram relíquias.
   - **Combate**: sem reações (defesa automática; a Substituição vira esquiva pela speed), sem disputa de ninjutsu, barreiras e estados elementais, **sem multiplicador de elemento no dano** (ninjutsu é dano comum), 4 efeitos com duração fixa (Queimar, Veneno, Atordoar, Medo), ritmo mais rápido.
   - **Origens**: kits enxutos, 1 passiva e 1 ativa simples por linhagem (proposta no plano da v0.44.0; o usuário pode ajustar).
   - **Relíquias**: catálogo único marcado por modo (números próprios do Roleta; as de equipe, ryō e talento só na Jornada; exclusivas do Roleta); no Roleta saem da fatia "Relíquia" da recompensa e do baú de chefe (1 de 3); sem relíquia inicial por enquanto; coleção única com filtro.
   - **Não apagar os conceitos que saem do Roleta**: reações, disputa, barreiras, estados elementais, efeitos mentais com fuga, linhas elementais, kits ricos e premium do guru ficam guardados (código clássico com os testes e `docs/reserva/`), porque o usuário talvez os leve para a Jornada.
   - Ordem: v0.45.0 combate, kits e progressão; v0.46.0 run no core, infinito e relíquias; v0.47.0 mais vilões.
   - **v0.45.0 (feito)**: motor novo `src/core/roleta/` (um toque por turno, esquiva pela speed, dano sem elemento, 4 efeitos, ativa grátis), kits enxutos das 11 linhagens (`src/data/roleta/kits.ts`), técnicas fixas que sobem com o nível (`src/data/roleta/techniques.ts`), eventos/itens/recompensa diretos (`roletaData.base`), Laboratório com o kit fixo, conquistas impossíveis viram "clássicas" (`legacy`). O clássico segue no código com os testes (`npm run sim:classico`) e em `docs/reserva/`. Decidido sozinho (o usuário revisa): todos os números dos kits e das técnicas, a esquiva 5% + 2% por speed (teto 30%), Queimar 5%/2 turnos, Veneno 4%/3, Medo −25% de dano e −15% de acerto, Concentrar 25%, Orochimaru do hardcore volta no máximo 3 vezes (no clássico era a janela de tempo); ajuste inicial do prodígio (Folha Furacão 8 → 6, Portões ×1,5 → ×1,3) e do Inuzuka (Presas 7 → 6). Simulação (`npm run sim:origens -- --runs 300 --seed 2`), Médio clássico → enxuto: Comum 68 → 75%, Nara 68 → 75%, Akimichi 61 → 88%, Yamanaka 70 → 77%, Aburame 61 → 84%, Inuzuka 59 → 94%, prodígio 76 → 95%, Uchiha 45 → 79%, Hyuuga 58 → 87%, Uzumaki 80 → 85%, Senju 87 → 96%; Difícil de 12–39% para 22–65%; Hardcore de 1–9% para 4–33%. Lutas de 3 a 6 rodadas (clássico: 7 a 20+). O enxuto ficou mais fácil para o bot e as linhagens de taijutsu (prodígio, Inuzuka, Akimichi) e o Senju passam do alvo (Médio 60–70%): decidir com o usuário (alavancas: força dos vilões no Roleta, fração de resistência 0,4, esquiva, Portões e Dupla).
   - **v0.46.0 (feito)**: run no core (`src/core/roleta/run.ts`): ciclo de 6 lutas sorteadas por categoria (`src/data/roleta/villains.ts`: 2 genin, 2 chunin, 1 jounin, chefe), sem blocos, exame nem lore; evento antes de cada luta e recompensa depois de cada vitória (comum/comum/rara); chefe cura tudo e abre o baú (1 de 3 relíquias de chefe); modo infinito (vilões × 1 + 0,3 × ciclo, rascunho; a vitória do 1º ciclo conta como vitória da run). Relíquias com **catálogo único** (`src/data/relics.ts`; `RelicDef.modes` e `roleta`): 31 da Jornada saem também no Roleta com números próprios, 5 exclusivas (Ferramenta ninja, amuletos, Contratos das cobras e das lesmas); Contrato dos sapos e Pesos de treino têm efeito diferente em cada modo; fatia **Relíquia** na recompensa; a roleta de itens fica só com recursos e consumíveis; coleção única com filtro. Histórico com ciclo e lutas, recorde do Roleta, conquistas dos ciclos 2/3/5; Chunin e Reprovado, mas vivo viram clássicas. Decidido sozinho (o usuário revisa): quais relíquias da Jornada saem no Roleta e os números, a fatia Relíquia com peso 15, os pesos da roleta de itens, um contrato por vez, e o **Orochimaru do Roleta volta só 1 vez** (`villains.insaneRevivesCap`): com o ciclo curto (5 lutas antes do chefe, contra 13 e o exame na campanha antiga), o jogador chega mais fraco e o Orochimaru com 2 voltas segurava até 60% das runs (Médio de 23% a 85%). Simulação (`npm run sim:origens -- --runs 200 --seed 2`, vence o 1º ciclo; entre parênteses, os ciclos 2/3), Médio: Comum 43% (33/30), Nara 47%, Akimichi 77%, Yamanaka 46%, Aburame 68%, Inuzuka 84%, prodígio 87% (73/71), Uchiha 58%, Hyuuga 61%, Uzumaki 68%, Senju 90%; Difícil de 12% (Comum, Nara) a 60% (prodígio); Hardcore de 5% a 37%. O Orochimaru segue sendo onde a maioria para. O Comum, o Nara e o Yamanaka ficaram abaixo do alvo, e as linhagens de taijutsu e o Senju acima: decidir com o usuário (alavancas: XP por luta ou ciclo mais longo, força do chefe, os kits de taijutsu).
   - **v0.47.0 (feito)**: 11 vilões só do Roleta, adaptados dos inimigos da Jornada (`roletaExtraVillains` em `src/data/roleta/villains.ts`, retrato emprestado da Jornada por `VillainDef.portrait`): genin Bandido, Capanga do Gatō, Renegado da Névoa, Ninja da Grama e Ninja da Chuva; chunin Irmãos Demônio (duas ações a 60%), Dosu, Zaku e Kin; jounin Kimimaro (marca da maldição) e Neji. O chefe segue só o Orochimaru. Fichas e números decididos sozinho (o usuário revisa). Simulação (200 runs, seed 2), Médio v0.46.0 → v0.47.0: Comum 43 → 35%, Nara 47 → 40%, Akimichi 77 → 68%, Yamanaka 46 → 47%, Aburame 68 → 62%, Inuzuka 84 → 82%, prodígio 87 → 79%, Uchiha 58 → 45%, Hyuuga 61 → 57%, Uzumaki 68 → 54%, Senju 90 → 80%; Difícil de 10% a 53%; Hardcore de 6% a 37%. Ficou um pouco mais difícil (os genin novos dão menos XP que o Mizuki). Nada foi compensado: o balanceamento do Roleta enxuto segue para o usuário decidir (alvo Médio 60–70%).
   - **v0.47.1** (decidido com o usuário): os Espelhos (Haku, Irmãos Demônio) giram uma roleta por ataque, como toda técnica de vários golpes; antes giravam duas, contra os docs. A fumaça anula o ataque inteiro. Simulação (1000 runs, seed 2), Médio antes → depois: Comum 35 → 35%, Nara 45 → 42%, Akimichi 70 → 70%, Yamanaka 48 → 49%, Aburame 65 → 63%, Inuzuka 74 → 75%, prodígio 82 → 85%, Uchiha 45 → 47%, Hyuuga 55 → 56%, Uzumaki 55 → 59%, Senju 78 → 77%. Em todas as dificuldades, nenhuma célula muda mais de 4 pontos: dentro do ruído. Nada foi compensado.

9. **Retratos dos personagens (feito na v0.90.0, ver a seção própria)**: hoje os vilões têm desenho próprio, mas os ninjas usam um molde único que só troca as cores (`ninjaPortrait` em `prototype/art.ts`), então Naruto, Sasuke, Kakashi, Lee e outros quase não se parecem com os personagens. Proposta: desenho próprio em SVG para os cerca de 20 principais; arte própria pode entrar depois em `public/img/jornada/<id>.webp`. Combinar antes de começar. **Combinado na v0.54.0**: arte oficial liberada nos retratos, com os arquivos fornecidos pelo usuário.

## Correções do jogador (06/11/2026)

Lista de problemas apontada pelo usuário jogando. Decidido com ele: pílula automática no protagonista, regen fixo menos no chefe, loja com aumento por compra e por estágio, ativa Esforço do Comum, infinito ×1,5 composto só no Hardcore, inimigos calibrados para o bot em 60–70% no Médio, recompensa do Roleta forte e escalando, Yamanaka, Nara e Aburame fora do Roleta.

- **v0.47.3**: abertura da luta não adianta o dano; nome de fatia estreita na roleta.
- **v0.48.0, reviver como habilidade**: só pílula (automática no protagonista) e técnica levantam; saem a ação Levantar e o limite de 3. Decidido sozinho (o usuário revisa): Reanimação 15 de chakra, espera 2, 50% do HP; quem tem (Tsunade, ficha nova de suporte Mika no sorteio do Comum, talentos Ninguém fica para trás e Primeiros socorros); Kabuto com Reanimação proibida (15, espera 3, 30%). **Efeito inesperado**: a simulação subiu. Antes, inimigos táticos e curandeiros levantavam aliados de graça, sem limite e com 50% do HP, o que os docs nunca descreveram. Decomposição por variantes (400 runs, Médio; dados alterados só em memória): tirar esse reviver dos inimigos dá +6 a +14 pontos; tirar o reviver grátis da equipe, −1 a −6; a Mika, quase nada. Simulação (1000 runs, seed 2), Médio/Difícil/Hardcore antes → depois: História 98/69/60 → 100/68/56, Comum 79/28/26 → 81/29/26, prodígio 92/59/56 → 98/67/62, Uchiha 75/19/16 → 83/18/16, Hyuuga 85/35/30 → 90/37/32. Compensado na calibragem dos inimigos, depois das outras mudanças.
- **v0.49.0, regen em valor fixo**: recuperação pós-vitória (HP/chakra: Fácil 35/10, Médio 25/8, Difícil 20/6, Hardcore 15/5), descanso 40/12, tratamento 50/15, kits 35 HP e 12 de chakra, Concentrar 8, regen por rodada 1–4 de HP, técnicas de cura 10–30 HP, eventos e relíquias. Decidido com o usuário: o chefe segue curando tudo. Decidido sozinho (o usuário revisa): valores iguais ao % antigo no nível 1 (HP 100, chakra 30); ramen da formatura segue cura total; reviver, aliado caído voltando e Vontade do Fogo seguem em % (são retorno, não regen); cura de técnica do inimigo escala com a força dele. Simulação (1000 runs, seed 2), Médio/Difícil/Hardcore v0.48.0 → v0.49.0: História 100/68/56 → 97/43/34, Comum 81/29/26 → 76/24/20, prodígio 98/67/62 → 96/58/48, Uchiha 83/18/16 → 76/13/11, Hyuuga 90/37/32 → 86/32/27.
- **v0.50.0, loja sempre aberta**: sai o nó de mercador do mapa e da História; botão Loja no HUD. Decidido com o usuário: +10% por compra e +25% por estágio, somando, com estoque salvo por estágio. Decidido sozinho (o usuário revisa): os pesos do mercador no mapa viram luta (45 → 53) e os do desconhecido, metade evento e metade luta; treino e tratamento sem limite, contidos só pelo preço (antes, 1 tratamento por visita); os estágios contam entre os ciclos do infinito; não abre durante a luta nem nas telas de evento e tesouro. O bot compra a cada parada: kit de HP abaixo de 50% da vida, senão a relíquia mais barata. Simulação (1000 runs, seed 2), Médio/Difícil v0.49.0 → v0.50.0: História 97/43 → 93/43, Comum 76/24 → 82/27, prodígio 96/58 → 98/64, Uchiha 76/13 → 79/15, Hyuuga 86/32 → 89/36. A História cai um pouco porque perdeu as 3 paradas sem risco com loja garantida; no mapa, sobem as lutas e o XP.
- **v0.51.0, Comum, infinito e inimigos**. Decidido com o usuário: ativa Esforço; Bunshin no Jutsu como técnica de turno; infinito ×1,5 composto só no Hardcore; bot no Médio em 60–70%. Decidido sozinho (o usuário revisa): Esforço +3 nos ataques, 3 turnos, 3 de chakra, espera 4; o Kunai segue conhecido, fora do moveset inicial; o talento "Esforço" vira Trabalho duro, para não repetir o nome; a IA cria clone com o Bunshin 40% das vezes quando não tem nenhum; run antiga em ciclo 2+ fora do Hardcore termina o ciclo e não segue. **Força dos inimigos**: a Jornada ganhou a própria (`enemyStrength`, 98/120/136/136%; antes vinha do Roleta, 90/110/125/125%), e o fator passa a contar uma vez só no dano (entrava no ataque e em `damageMult`; com isso, ×1,5 valeria ×2,25). A curva é íngreme: 1,15 dá Comum 71%, 1,21 dá 59%, 1,24 dá 53%, 1,4 dá 20%. Escolhido 1,2: o Comum entra no alvo; subir mais o derrubaria sem trazer os outros. Simulação (1000 runs, seed 2), Médio/Difícil/Hardcore v0.50.0 → v0.51.0: História 93/43/36 → 93/61/55, Comum 82/27/24 → 61/27/23, prodígio 98/64/57 → 96/69/64, Uchiha 79/15/13 → 69/26/22, Hyuuga 89/36/34 → 85/50/42. **Fora do alvo no Médio**: História 93%, prodígio 96%, Hyuuga 85%, Uchiha 69% (alvo 50–60%); um multiplicador só não resolve: ver [decisoes.md](decisoes.md). O Difícil e o Hardcore subiram em algumas classes porque o fator deixou de contar duas vezes no dano. Curva do infinito no Hardcore (`npm run sim:jornada -- 300 2 8`, fração das runs que vence cada ciclo): Comum C1 22% · C2 17% · C3 12% · C4 8% · C5 1%; prodígio 68 · 50 · 35 · 15 · 3%; Uchiha 24 · 20 · 12 · 5 · 1%; Hyuuga 43 · 31 · 20 · 8 · 3%; ninguém vence o C6.
- **v0.52.0, Roleta**. Decidido com o usuário: roleta forte e escalando; Yamanaka, Nara e Aburame fora do sorteio, guardados para a Jornada. Decidido sozinho (o usuário revisa): pesos Status 35, Relíquia 22, XP 20, Itens 18, Jackpot 5; Status junta estágios, resistência (2/4/6) e crítico (1/2/3%; a fatia antiga dava 2/4/6% sem o resto); XP 50/100/150% do custo do nível; Jackpot com relíquia rara e cura de 25%; raridade +1 por ciclo; as conquistas Bom de ouvido e Que problemático viram clássicas junto com as de vitória; Mestre dos clãs pede 8 origens; o peso do Comum não mudou. Simulação (`npm run sim:origens -- --runs 1000 --seed 2`), Fácil/Médio/Difícil/Hardcore antes → depois: Comum 82/35/12/5 → 88/47/16/9, Akimichi 93/70/34/23 → 97/76/48/35, Inuzuka 94/75/40/29 → 98/82/54/39, prodígio 97/85/57/40 → 99/88/64/49, Uchiha 83/47/15/9 → 91/56/26/16, Hyuuga 89/56/21/14 → 93/69/33/21, Uzumaki 90/59/24/12 → 94/67/33/22, Senju 98/77/41/29 → 99/84/54/38. **Efeito a decidir**: quem vence o 1º ciclo quase não cai mais (Médio, ciclos 2/3: Comum 42/42, prodígio 84/84; antes 21/18 e 68/60): a raridade cresce mais rápido que os vilões. Nada foi compensado.
- **v0.53.0, dōjutsu que evolui e chakra na hora**. Decidido com o usuário: 3 tomoe e Byakugan desperto substituem a forma básica (campo `evolves`); nomes Sharingan (3 tomoe) e Byakugan (desperto). Decidido sozinho (o usuário revisa): os descontos do Leque do clã, do Pergaminho do Punho Suave e de Visão ampla valem também para a forma evoluída, para evoluir não encarecer a ativa. Simulação (1000 runs, seed 2), Médio/Difícil/Hardcore v0.52.0 → sem o desconto novo → v0.53.0: Uchiha 69/26/22 → 73/28/23 → 76/28/25, Hyuuga 85/50/42 → 85/53/48 → 85/53/48; as outras classes e o Roleta não mudam. **A alta vem de um limite do bot**: ele usa a primeira ativa de fortalecimento da lista, que era a forma fraca; agora só existe a forte. Um humano, que podia alternar as duas para ficar quase sempre fortalecido, perde essa opção, e a simulação não mede isso. Nada foi compensado.

## Direção visual (v0.54.0, 07/11/2026)

Orientação do usuário: a interface deve parecer parte do universo ([visual.md](visual.md)). Decidido com ele: arte oficial liberada nos retratos, piloto de 3 telas antes de estender, cor por modo mantendo os 2 temas, 8 a 10 locais marcantes (3 no piloto). Decidido sozinho (o usuário revisa): os itens listados em [decisoes.md](decisoes.md), item 6. Só visual: `scene` não sorteia nem entra em regra. Simulações antes → depois idênticas, linha a linha (`npm run sim:jornada -- 100 2` e `npm run sim:origens -- --runs 100 --seed 2`).

**v0.55.0** (pedido do usuário): os rostos do Monumento saem; Konoha fica com céu, sol, torre e telhados. Verde, Laranja e Marrom substituem dia/noite nos dois modos: sai o modo noturno, a cor por modo e a preferência por modo. Só visual; simulações antes → depois idênticas, linha a linha (mesmos comandos).

**v0.56.0** (pedido do usuário, com referências): volta a paleta antiga (Sumi e Pergaminho com dia/noite); saem as três cores. O Portão e a entrada da Jornada ganham a estrutura dos mockups (pergaminho rasgado, nuvens, letra manuscrita, citação, cards com arte, barra inferior, progresso e conquistas recentes) e vagas para ilustrações do usuário; a liberação de arte oficial passa a valer também para elas. `journeyProgress` no core só lê a run. Simulações antes → depois idênticas, linha a linha (mesmos comandos).

## Dualidade Naruto e Sasuke (v0.58.0, 08/11/2026)

Pedido do usuário: a dualidade Naruto/Sasuke como eixo da identidade. Decidido com ele: 4 arcos (conteúdo novo conferido com o mangá e apresentado), `sasuke.webp` como arte do Vale do Fim, campanha do Sasuke só em arquitetura e design doc. Feito: Portão dia/noite (Naruto e Sasuke), mapa único de artes `SCENE_ART`, faixa de arcos, campanhas (`CampaignDef`) e migração do save. Decidido sem ele, para revisar ([decisoes.md](decisoes.md) item 19): o evento Itachi e Kisame, o descanso Pousada de Tanzaku e o Kabuto como chefe. Simulação (300 runs, seed 2), vitória antes → depois: Fácil 100 → 100%, Médio 92 → 92%, Difícil 58 → 59%, Hardcore 50 → 51%.

## Origens: Prodígio no Comum e máximo de 2 elementos (v0.59.0, 08/11/2026)

Pedido do usuário, com os números do Inuzuka, Uchiha, Uzumaki e Senju definidos por ele (o Comum seguiu a proposta: 12/13/5, res. 10/9, chakra 32). Regra: o Comum que tira 0 elementos é o Prodígio do taijutsu (peso dele passou ao Comum, 39; elementos do Comum [18, 36, 24]); clãs 1 a 2 (75/25); Senju 1 a 2 (50/50); máximo 2 para todos. Os testes de fórmula do clássico usam uma base congelada das origens antigas (`formulaData`, `tests/helpers.ts`). Simulação do Roleta (1000 runs, seed 2), Médio antes → depois: Comum 47 → 68%, Akimichi 76 → 76%, Inuzuka 82 → 86%, Prodígio 88 → 88%, Uchiha 56 → 62%, Hyuuga 69 → 66%, Uzumaki 67 → 80%, Senju 84 → 93%. Jornada sem mudança.

## Roleta reformulada (v0.59.0, 08/11/2026)

Pedido do usuário: lutas com HP e chakra cheios, roleta de relíquia pós-luta com pesos por categoria (sem escolha; o baú do chefe fica), infinito só no Hardcore com o ciclo novo acima do último chefe, e a correção do Hardcore que não liberava (a vitória era sobrescrita por "abandonada" ao sair depois de vencer). Decidido sem ele: os pesos da roleta de relíquia, o piso do infinito e a força dos vilões (Chefe ×0,9; os outros ×1). Simulação do Roleta (1000 runs, seed 2), média do Médio: antes 74%, só com a regra nova 59%, com o Chefe ×0,9 65%.

## Revisão estrutural: natureza, Bunshin, Portões e chakra (v0.59.0, 08/11/2026)

Pedido do usuário com as respostas: o Comum também usa ninjutsu elemental; a natureza das outras origens é silenciosa; as outras Kekkei Genkai saem do jogador; os Portões novos valem nos dois modos. Regras comuns em `src/core/nature.ts`, `clones.ts` e `gates.ts`. Decidido sozinho: Mokuton em 3% dos Senju; Bunshin com 5 de chakra no Roleta; Portões com abertura 4 (Roleta) e 3 por portão (Jornada), manutenção `ceil(2 × 1,5^(n−1))` e peso de nível +25%; o vilão do Roleta fica com a regeneração e o Concentrar antigos; a IA da Jornada só cria clone com HP < 70%. Simulação (Roleta 1000 runs e Jornada 300, seed 2), Médio ponderado do Roleta: 64% → 58%; tabelas em [decisoes.md](decisoes.md) (item 24).

## Proporções de tela (v0.59.1, 10/11/2026)

Pedido do usuário: o layout ficou apertado, sobreposto e com tamanhos errados em notebook (1366×768 e Full HD com escala) e tablet. Checklist fechado com ele: composição por largura e altura, tablet em pé como celular expandido, tablet deitado como desktop compacto com toque, piso de altura, escala fluida, todas as telas. Os números foram decididos sozinho ([decisoes.md](decisoes.md) item 25). Só visual: nenhuma regra nem número de balanceamento mudou; testes (570) iguais.

**Arte e composição** (11/11/2026, mesma versão): depois do teste, o usuário apontou que as imagens dos cards não se ajustavam e que as peças brigavam entre si. Decidido com ele: a arte preenche a célula com foco (moldura única, proporção lida no build, foco no `SCENE_ART`), fica dentro do card, e cada peça ocupa o seu espaço, sem sobreposição. Limites de corte, focos e ordem de saída decididos sozinho ([decisoes.md](decisoes.md) item 25). Só visual; 576 testes (6 novos, do leitor de dimensões).

## Combate unificado: efeitos, barreiras, clones (v0.77.0, 15/11/2026)

Pedido do usuário, depois do relatório de diferenças entre os modos: cada golpe rola no Roleta; o elemento não multiplica o dano no HP, só contra barreiras; item sem gastar a vez no Roleta; os mesmos efeitos nos dois modos (atordoar com trava, mais o Medo); 8 tipos de clone; Vontade do Fogo da Jornada até o Difícil. Escolhido com ele: trazer as 4 barreiras do clássico para os dois modos; Veneno 5% por 3; os 8 clones com donos; Vontade Fácil 2, Médio 1, Difícil 1. Regras em [fundamentos.md](base/fundamentos.md#efeitos-arcade-história-e-campanha).

**Decidido sozinho**, para revisar ([decisoes.md](decisoes.md) item 33): números de clone e de barreira (tabelas em fundamentos.md); no Roleta, o efeito da técnica rola uma vez por técnica que acertou (não por golpe) e a Bomba de fumaça esquiva o ataque inteiro; o Selo dos Pontos Vitais do Hyuuga troca 20% de atordoar por 25% de bloqueio de chakra; na Jornada, o Sino ilusório, a Flauta demoníaca e a Ilusão dos corvos trocam atordoar por Medo (35/30/30%), e os imunes a Medo são Naruto, Sasuke, Kakashi, os Uchiha e Gaara/Shukaku; na Jornada os clones de um lutador são todos de um tipo e erguer outra barreira troca a de pé; o Mokuton dá +10% de acerto (na Jornada não há "próxima ação" para mostrar); as chances de atordoar do Roleta não caíram, embora o atordoar tenha passado de 1 para 2 turnos; os vilões do Roleta não ganharam clones.

**Roleta** (`npm run sim:origens -- --runs 300 --seed 2`, vitória no 1º ciclo, Médio e Difícil, antes → depois):

| Origem | Médio | Difícil |
|---|---|---|
| Comum | 47 → 47 | 19 → 21 |
| Akimichi | 81 → 70 | 47 → 43 |
| Inuzuka | 74 → 72 | 44 → 39 |
| Prodígio | 85 → 84 | 56 → 63 |
| Uchiha | 38 → 33 | 12 → 10 |
| Hyuuga | 63 → 45 | 29 → 18 |
| Uzumaki | 73 → 71 | 44 → 40 |
| Senju | 86 → 84 | 57 → 63 |

O Hyuuga foi quem mais caiu (o Selo dos Pontos Vitais deixou de atordoar, e o bot não escolhe quando bloquear vale mais); no Fácil, 90 → 75. Akimichi e Inuzuka perderam alguns pontos (os golpes duplos dos vilões e dos cães agora erram separados). Prodígio e Senju subiram no Difícil.

**Jornada** (`npm run sim:jornada -- 300 2`, Médio/Difícil/Hardcore; antes → só o combate novo, com a Vontade antiga → com a Vontade nova):

| Run | Antes | Só o combate | Depois |
|---|---|---|---|
| História | 82/36/15 | 87/44/12 | 97/67/12 |
| Comum | 71/36/11 | 77/40/14 | 84/53/14 |
| Prodígio | 78/40/12 | 82/37/12 | 89/48/12 |
| Uchiha | 66/25/8 | 70/25/11 | 75/34/11 |
| Hyuuga | 71/36/11 | 77/39/12 | 81/43/12 |

O combate novo sobe o Médio de 4 a 6 pontos (sem o ×0,8 da desvantagem de elemento, as lutas contra Haku e Zabuza ficaram mais fáceis); a Vontade do Fogo no Médio e no Difícil soma de 5 a 10 pontos no Médio e até 23 no Difícil. O Hardcore quase não muda (não tem Vontade). Nada foi compensado.

**Especificação dos clones** (do usuário, mesmo dia): cada clone com nível de especialização e identidade; Mizu 25% de golpe junto, Suna 25% de bloqueio, Raiton 5% e 25%, Kage do Roleta 35%, Mokuton 65% / 2 golpes / 25% e custo 8 / 6; teto de 70% na soma dos golpes junto da Jornada; um contra-ataque por golpe (decidi: vale o maior entre o do talento e a descarga); no Roleta, recriar o clone de pé passou a ser bloqueado no core (antes, só na tela). Simulação (Médio/Difícil, depois da v0.77.0 → com a spec): Roleta Uzumaki 71/40 → 68/34, Comum 47/21 → 48/23, Senju 84/63 → 85/63, as outras iguais ou com 2 pontos de diferença; Jornada Comum 84/53 → 80/53, as outras com até 1 ponto. Nada foi compensado.

## Crítica no UI Lab: celular e desktop (v0.76.2, 14/11/2026)

Crítica de design dos 113 cenários do UI Lab, com captura de tela de cada um (390×844 e, numa amostra, 360, 1024, 1440 e tema claro). O usuário pediu as correções de prioridade P0 e P1, celular primeiro. Só visual: nenhuma regra nem número de balanceamento mudou; testes (703) iguais.

- **Modo História no celular (P0)**: o botão "Começar a História" ficava embaixo do card do Sasuke e não recebia o toque. A causa era o nome `.jc-panel`, usado pelo quadro de cena e pelo card de perspectiva; a altura fixa do quadro (24vh) vazava para o card. As regras do quadro passaram a valer só com `.jscene`. Resolveu também a arte cobrindo "Escolha a classe" no preparo do Caminho Ninja.
- **CTA preso ao pé**: nos eventos e relíquias da Roleta o botão ficava abaixo da dobra (o invólucro `#cta` tinha a altura do próprio botão). Agora gruda no pé da tela, com degradê até o fundo, e no mapa o "Abandonar run" saiu da faixa presa (fica no fim da página). Decidido sozinho: Voltar ao mapa e Lutar lado a lado; a roda girada não alarga mais a página (`overflow-x: clip`).
- **Cabeçalho em 360px**: o Menu fica só com o ícone até 380px (antes a barra empurrava a página para 382px).
- **Bandeja da luta da Jornada**: fica montada, apagada e inerte ("Vez dos outros…") fora do turno do jogador, com a mesma altura; antes sumia e voltava em outra posição.
- **Portão do celular com Jornada salva**: o card Progresso da Jornada entra acima dos modos, como já dizia o [visual.md](visual.md).
- **Desktop**: luta da Roleta no notebook (900–1279px) com as ações e a ficha do vilão na direita, retratos compactos e rolagem quando falta altura (antes a faixa de Iniciativa cobria os lutadores e a ficha caía no rodapé); fim da run com o card do jogador à esquerda, inteiro; coluna do Portão com o progresso primeiro e o pé esmaecido quando rola (a ordem de saída segue o visual.md); loja numa coluna de 880px.
- **Estampa Hyuuga**: os dois triângulos sobrepostos liam, em grade, como uma estrela de seis pontas (símbolo religioso). Decidido sozinho: os Oito Trigramas, um círculo com oito traços.
- **Selo "Difícil" no Registro**: o papel do Registro ganhou os mesmos tons escuros do `.parchment` (`--foe`, `--jin`, `--ck-2`); o selo ia de cerca de 1,3:1 para legível.

**v0.76.3 a v0.76.7** (mesma branch, PR WIP; o usuário pediu os P2 e P3 em seguida). Decidido sozinho, o usuário revisa no PR:
- Textos: o título do evento virou "Vilão à frente" ("Rumo a Ninja da Grama" pedia artigo); "Vontade do Fogo usada" só com uma ou mais; o fim do infinito da Roleta não diz mais "Vitória"; o chip do ciclo mostra o bônus dos vilões; o botão do baú diz só "Pegar"; "Melhorar técnica"; rótulos curtos "R. física"/"R. mental" na caixa de status; o total de conquistas do Registro conta as da Jornada.
- Leitura: rótulos da roda reorientados quando ela para; na faixa de iniciativa o nome sorteado vai para o lado oposto ao marcador e a fatia perdedora escurece sem opacidade no texto; nomes abaixo de 24px passam de `--font-display` para `--font-hand`.
- Jornada: atalhos do HUD numa linha no celular; Abandonar e Desistir discretos (cor de perigo só no foco); um "Levantar <nome>" por caído; inimigos repetidos numerados; elite em losango de borda dupla; ícone novo de baú (`chest`) no tesouro; nós adiante apagados; "Sair" da loja secundário.
- Picos: palco de chefe e elite na luta (selo, moldura, retrato maior, carimbo 将 na entrada do chefe); revelação do Caminho Ninja com o elemento em kanji carimbado (火水風雷土; prodígio 体, Hyuuga 天), sem roleta, como pediu o usuário; fim da Jornada com letreiro grande, trilha com o tipo da parada e selo 報 no fim do infinito; carimbo 昇 no "Subiu de nível" e 道 no aviso de ciclo.
- Polimento: vinheta do Início cortada (as barras duplas a 1024px); brasão da árvore cortado no corpo; casas vazias na sequência de selos; nomes nas mãos do jokenpô; botão de descanso curto com a dica; Registro com altura fixa; sombra de tinta mais marcada no pergaminho do tema claro; alvos de toque de 44px no toque.
- UI Lab: a fixture de vitória da Roleta passa o chefe para os vencidos (como no jogo); o "chefe anônimo" no fim da run era da fixture.

Ficam para depois: tela de erro e toasts (sem cenário no lab), `prefers-reduced-motion` e teclado, retratos próprios (os placeholders são o mesmo rosto) e a revisão do estado "Já tem" da loja.

**Segunda crítica e v0.76.8 a v0.76.11.** Nova crítica no UI Lab depois da v0.76.7: 28/40 (antes 23/40), P0 1 → 0, P1 7 → 3. O usuário escolheu: P1 do celular primeiro, variações de retrato em SVG (sem esperar arte) e tudo da nova crítica neste PR. Decidido sozinho, o usuário revisa no PR:
- v0.76.8: depois do giro a tela rola até o resultado ficar acima do Lutar (regressão do CTA fixo); luta da Roleta compacta a 390×844 (registro em uma linha, retrato de 64px, status do vilão numa linha); luta da Jornada até 760px de altura sem a faixa de relíquias e com retratos de 54px; bandeja no lugar durante a escolha de alvo; Ficha com 44px também no `.ally-hud`; conquistas do Início só do catálogo; `overflow-x: clip` no `html` do Início e da entrada da Jornada; moldura dourada dupla na elite; 将 da arena da Roleta visível (0,2).
- v0.76.9: carimbo grande (`.jc-peak`) em vitória, estágio, ciclo e fim da run; o herói do Caminho Ninja mostra o retrato da classe na cena (exceção registrada no visual.md); traços próprios em SVG (`NINJA_STYLE`) para Kakashi, Irmãos Demônio (`ninja:gozu`/`ninja:meizu`) e capangas.
- v0.76.10: origem da Roleta no PC com a última roda parada no palco; árvore no notebook em seis colunas com rótulos menores.
- v0.76.11: "R. física"/"R. mental" também na ficha do vilão; fim do infinito e abandono da Roleta com 報; ícone de dado com pips vazados; preço da loja em ouro claro sobre a etiqueta escura; etapas futuras do mapa apagam só os ícones (texto em `--muted`); botões de treino e tratamento sem parênteses (detalhe na dica ou no subtítulo); pé da coluna do Início esmaece só quando rola.

Ficaram de fora: rolagem interna da loja acoplada a 1440 (a seção já é dobrável), o nome do ninja repetido nas abas do Registro no celular, o rótulo vencedor da roda na vertical (o carimbo sobre a roda já mostra o resultado na horizontal) e os parceiros genéricos do Caminho Ninja (são o molde da classe).

**Telas grandes (v0.76.12, 15/11/2026).** O usuário testou num monitor 4K e achou dois problemas: a faixa com o nome do arco saía cortada na arte da trilha, e aviso, evento e minijogo pareciam o celular esticado. Ele escolheu a página dupla para as cenas e o conserto nos dois modos.
- Arte do arco: a borda de tinta estava na célula, que a 2560×1440 tinha 634×1220 para uma arte de 0,70. A máscara crescia com a célula e cortava a faixa do nome, e a arte perdia os lados. Agora a borda vai na arte, que fica na proporção dela (numa célula estreita, a arte larga é cortada até 1,35 de altura por largura). A faixa fica no pé da arte, fora da máscara.
- Cena da Jornada no PC: antes, uma coluna de 46vw (662px a 1440, quadro de 266px). Agora é a página dupla na altura da janela, até 1560px: o quadro alto à esquerda, com o retrato de até 260px, e o pergaminho à direita. Nos picos, o carimbo fica na dobra. No minijogo, o tabuleiro ocupa ~3/4 da tela: memória 6×2 e selos 8×1, cartas medidas pela altura, jokenpô com mãos de até 220px. Quando o conteúdo é longo (relatório do fim), a página rola.
- Roleta no PC: no aviso e no "Subiu de nível", o popup cobria o carimbo. Agora o carimbo fica no palco e o card ao lado. O jokenpô do evento ganhou mãos maiores.
- Conferido a 1024×768, 1280×720, 1440×900, 1920×1080 e 2560×1440 (tema claro numa amostra), sem rolagem lateral. O celular (375×812) não mudou.

**Evento em destaque (v0.76.13).** Na página dupla, o quadro do local tinha foco demais (a 1440: quadro 734×774, pergaminho 537×184, retrato de 180px). Pedido do usuário: "composição, mas não o foco". Mostrei três referências: A, o pergaminho com vinheta (Fallen London e Sunless Skies); B, o local ao fundo (eventos de Slay the Spire); C, uma faixa no alto. Ele escolheu B. O local agora cobre o palco, apagado (opacidade .5 e véu do lado do texto). O pergaminho fica à frente, à direita, com 806px a 1440 (62% do palco), e o retrato tem até 170px no canto. O carimbo dos picos fica no canto do pergaminho. No minijogo, o pergaminho vai a 78% e leva o tabuleiro. Conferido nas mesmas larguras, sem rolagem lateral e sem rolagem vertical no minijogo a 1280×720. O celular não mudou.

**Centralizado e paradas (v0.76.14).** O usuário aprovou o local ao fundo, mas pediu o pergaminho centrado. Ele não entendeu o deslocamento, principalmente no minijogo. O motivo foi uma composição assimétrica copiada da referência: o lado esquerdo ficava para o local e para quem está em cena, e o véu escurecia só o lado do texto. No minijogo, o deslocamento só tinha sido herdado. Agora o pergaminho fica centrado, com uma vinheta no lugar do véu lateral; o retrato fica na margem e, no minijogo, o pergaminho desconta o retrato dos dois lados. A pedido dele, o mesmo palco foi para o descanso, o tesouro, a relíquia de história e a escolha do chefe (paradas e recompensas). Ficaram de fora talentos, moveset e a revelação do Caminho Ninja, por escolha dele. Conferido a 1024, 1280×720, 1440 e 2560, sem rolagem a 1280×720; o celular não mudou.

## Auditoria de design e etapa 1: cena narrativa (v0.72.0, 14/11/2026)

Pedido do usuário: auditoria criteriosa da experiência visual com o Impeccable, sem alterar nada, e um plano de evolução. Depois de aprovar o relatório, escolheu começar pela etapa 1 (narrativa), com falas por toque e os retratos em SVG de hoje.

**Diagnóstico** (o critério é o do próprio `docs/visual.md`): o jogo tem duas linguagens, e a fronteira é a porta da run. Fora dela (Portão, entrada da Jornada, ficha, a roda do Roleta) é pergaminho, selo e tinta; dentro da run da Jornada (trilha, evento, vitória, descanso, fim) era card grafite com texto e botões, que é onde o jogador passa o tempo e de onde vem a sensação de painel com tema. A direção não estava errada: estava aplicada pela metade. Nota nas heurísticas de Nielsen: 25/40.

**Achados medidos**: 48 tamanhos de letra em 304 declarações e 33 regras abaixo de 12 px, sem escala em tokens; sete pares de cor usados como texto abaixo do contraste mínimo (o pior, vermelho sobre superfície no tema escuro, 2,61); 15 componentes clicáveis sem foco próprio; alvos de 26 a 38 px; técnica desenhada de 5 jeitos e relíquia de 5; três linguagens de sombra; no celular, as ações da luta ficam abaixo da dobra; a vantagem de elemento não aparece onde se decide. O detector do Impeccable deu 177 achados, quase todos ruído (cores da arte em SVG e do tema claro, que o DESIGN.md não documenta). A auditoria rodou em contexto único (modo de planejamento), sem o par de subagentes que o método pede.

**Etapa 1, o que entrou**: componente de cena (quadro do local com quem está em cena, pergaminho, selo, opções em tiras de papel) em evento, vitória, lição, estágio concluído, ciclo, desconhecido e relíquia ganha; fala da luta como corte de quadro, com avanço por toque; a regra dos três materiais em `docs/visual.md`. Achado no caminho: **a fala de abertura das lutas nunca aparecia** (a animação partia do registro depois da abertura); agora aparece, com os outros eventos da abertura (o Iruka entrando, a névoa do Zabuza).

Decidido sozinho: quem aparece no quadro de cada evento (quem não tem ficha, como a Hinata e o Tazuna, fica com o rosto de quem está junto); os kanji dos selos (todos do recorte); a faixa do aliado entrar pela esquerda e a do inimigo pela direita; no modo instantâneo, a fala segue sozinha em 0,65 s. Nenhuma regra de jogo nem número mudou; a simulação não foi rodada de novo.

Verificado no navegador: o evento do pergaminho (celular), o corte de quadro do Mizuki (5 falas tocadas até o fim da luta), a cena de vitória (celular e PC). Não verificado: tema claro, tablet, a cena de relíquia de elite, a lição do sino e o narrador.

### Etapa 4: acabamento (v0.76.0, 14/11/2026)

Última etapa do plano. O que entrou: Girar preso ao pé da tela na Roleta no celular; tela do nome em papel; próxima parada e dica da trilha em papel; quatro brilhos difusos trocados por anel e sombra dura (pontos de talento, traço e selo ativos da árvore, nó escolhível do mapa). Detalhe em [visual.md](visual.md#acabamento).

Decidido sozinho: só a próxima parada e a dica viram papel (o HUD, a loja embutida, o resumo da run e os caminhos abertos ficam em laca); os brilhos de golpe e de entrada de forma ficam, por serem efeito de uma batida; o botão Girar fixo usa a largura de até 260px.

**Não feito**: levar os pergaminhos do Início ao celular (item 17 de decisoes.md). É uma reescrita do Portão, que o próprio visual.md deixa "se o desenho do PC agradar"; não há como saber isso sem o seu teste. Também ficou o que a etapa 0 listou (durações fixas, branco sobre as barras, cores soltas).

Conferido no navegador: tela do nome no celular (papel, selo, campo); Girar sticky na primeira roda (no pé da tela, a 750 a 802px de 812); trilha no PC com tema claro (próxima parada, dica e loja em papel, HUD em laca). Não conferido: tema escuro nessas telas, tablet, a árvore e o mapa sem os brilhos, e a Roleta no PC.

### Etapa 3: progressão e fim (v0.75.0, 14/11/2026)

O que entrou: cartão de técnica canônico (`techCard`) no moveset e na ficha; loja num container de papel nos dois tamanhos; fim de run da Jornada como relatório de missão, com caminho percorrido, equipe, relíquias e talentos finais, dentro da cena narrativa. Detalhe em [visual.md](visual.md#cartões-e-peças-comuns-das-runs).

Decidido sozinho: o botão de luta fica fora do cartão canônico (tem estado); as vagas do moveset seguem como selos; o cartão de relíquia já era um só, então só o container da loja mudou; o relatório do Caminho Ninja não tem o "caminho" (o mapa é sorteado, sem trilha fixa); a vitória e a derrota usam o mesmo relatório. A cor do tema na árvore, no moveset e na loja continua a da classe.

Conferido no navegador (celular, tema claro): moveset com o cartão novo e o realce das vagas; loja em papel com prateleira, bolsa e treino; relatório de derrota (selo 敗, 48 paradas, 21 feitas, a da queda marcada, equipe e relíquias). Não conferido: a ficha com o cartão novo (a tela da Ficha não foi aberta), o relatório de vitória, o do Caminho Ninja, o PC e o tema escuro nessas três telas.

Não feito: a loja do PC com os dois containers unificados só foi vista pelo código; o texto "Quedas da equipe" ficou na lista de strings sem uso.

### Etapa 0: fundamentos (v0.74.0, 14/11/2026)

Pedido do usuário: executar as etapas 0 e 3 do plano, depois de incorporar as mudanças do Impeccable (commit à parte).

O que entrou, medido na auditoria: **contraste**, o que falhava em texto (`--accent` sobre superfície escura 2,61; `--accent-2` 3,95 a 4,37; hover do botão primário 3,81; no claro, dourado 4,38, apoio 4,12, XP 3,54, chakra 4,32, folha 4,40); **escala tipográfica** (48 tamanhos, 33 regras abaixo de 12px, para 11 passos, mínimo de 12); **foco** (15 componentes sem anel); **alvos de toque** de 26 a 40px; **movimento** (pulsos infinitos; número de dano que sumia com menos movimento). Detalhe em [visual.md](visual.md#fundamentos).

Decidido sozinho: os valores novos dos tokens (calculados para passar de 4,5:1: `--accent-text` #f07070 no escuro e #a3121b no claro; no claro, `--gold` #735518, `--muted` #5f5140, `--steel` #5e5a53, `--accent-2` #b3191f, `--xp` #876620, `--ck-2` #2f60b0, `--leaf` #456d2e; no escuro, `--accent-2` #c92a31); a escala de tamanhos (12 a 32); os pontos de corte ao arredondar (12,5 vira 12; 14,5 vira 14; 17 e 19 viram 18); quatro repetições para os pulsos. O dourado e o vermelho do tema claro ficam um pouco mais escuros que antes.

Conferido no navegador (celular): a luta no escuro (bandeja, etiquetas, rótulos de barra) e a árvore no claro. Não conferido: as demais telas com os tamanhos novos (a mudança é de 280 pontos, a maioria de 1 a 2px), o foco por teclado em cada componente e o PC.

Não feito: as durações fixas viram token; o branco sobre as barras; as cores soltas; reescrever os paddings na escala de espaço.

### Etapa 2: combate (v0.73.0, 14/11/2026)

Pedido do usuário: seguir com o plano de design junto do Impeccable. A crítica que ele rodou antes (`.impeccable/critique`, telas da Jornada, 27/40) apontava os mesmos dois P1 da auditoria: ordem de turno e fraqueza elemental invisíveis fora do widescreen, e o menu de combate com 10 a 12 controles e o Desistir colado.

O que entrou: no celular, menu em bandeja fixa no pé da tela, com abas (Técnicas, Ativas, Ações, e Aliado caído quando há), sem rolagem; vantagem de elemento no botão da técnica e em cada alvo; ordem da rodada no celular; confirmação do jogo no lugar do `window.confirm` nas quatro ações da Jornada (abandonar na trilha e no mapa, desistir na luta, começar por cima de um save); nome acessível nos ícones de estado no lugar do `title` nativo. Os estilos ficaram num arquivo novo (`jornada-combat.css`), para não misturar com as folhas alteradas pelo Impeccable, que seguem fora dos commits.

Decidido sozinho: o botão mostra o **melhor** multiplicador entre os alvos de pé (cada alvo mostra o seu na escolha); a aba aberta é lembrada entre turnos, e aliado caído abre a aba dele; o foco da confirmação começa em "Continuar jogando". Nenhuma regra nem número mudou.

Conferido no navegador (celular, 375×812): a bandeja termina no pé da tela sem rolar (ataque à casa do Tazuna, três inimigos); troca de abas; etiquetas ×1,25 nos dois Irmãos Demônio com a Lança de terra, e no botão ×0,8 para a Bola de Fogo; a confirmação de desistir (foco em "Continuar jogando", fecha com Escape, a luta segue na mesma aba). No PC (1280×800), medido sem captura de tela: as abas somem e os três grupos aparecem com título. As capturas de tela falharam no fim por a janela estar oculta.

Não conferido: tema claro, tablet, a aba "Aliado caído" numa luta de verdade, janela baixa e deitada (800×450 usa a bandeja do celular, que ocupa metade da altura).

Adiado: confirmações nativas do modo Roleta; dica própria em cada ícone de estado; as duas cores literais da etiqueta de vantagem (os tons escuros do pergaminho, que ainda não são token).

### Revisão da etapa 1 (v0.72.1, 14/11/2026)

Pedido do usuário: revisar a etapa narrativa antes de seguir, sem funcionalidade nova, sem rosto substituto e sem incorporar as mudanças externas.

Corrigido:
- **Retrato substituto.** Na v0.72.0, quem não tinha ficha aparecia com o rosto de quem estava junto (o Kakashi no lugar do Tazuna e do Ebisu, o Naruto no da Hinata, o Sasuke no de Itachi e Kisame, o Mizuki numa cena em que o Naruto está sozinho), e o Haku da floresta aparecia de máscara. Agora o dado diz quem está de fato na cena, e quem não tem representação própria aparece só com o nome. O Iruka, que usa o ninja genérico, também. A regra e a tabela por personagem estão em [visual.md](visual/run-historia.md#quem-aparece-na-cena).
- **Nome por cima do título**: sem retrato, a tira com o nome ficava pendurada sobre o título do pergaminho; passou para dentro do quadro.
- **Tema claro**: o pergaminho sumia sobre a página de papel (sombra mais marcada) e o cenário do quadro estava lavado (30% para 50%).
- **PC sem ninguém em cena** (relíquia ganha): o quadro em pé era um vazio alto; virou uma vista baixa do local.

Conferido no navegador: tema claro e tablet em pé (evento do Tazuna, sem rosto); lição do sino no celular com tema claro (Kakashi em cena, a primeira linha como fala, 3 falas tocadas); relíquia de elite no PC (Irmãos Demônio: vitória, depois a cena da relíquia com o selo 宝); fala do narrador (ataque à casa do Tazuna: sem retrato, recebe o foco, fica na tela até o toque, fecha com Enter); modo instantâneo (a fala fecha sozinha em 0,67 s); luta do Haku inteira (4 falas, do inimigo e dos aliados, todas com retrato, vitória e escolha de chefe).

Não conferido: o **movimento** das animações. O painel do navegador estava oculto durante os testes, e nele as animações só avançam quando há captura de tela; a lógica (aparecer, esperar, fechar) foi medida, o tempo das animações não. Também não foram vistas as cenas de estágio concluído, novo ciclo, nó desconhecido e Vontade do Fogo, que usam o mesmo componente com outro selo.

Adiado: tablet em pé segue em coluna única, com espaço sobrando embaixo (é a regra "celular expandido" do projeto); retratos dos personagens sem recurso.

## Revisão da História, parte 3: árvores de talento do Naruto (v0.71.0, 14/11/2026)

Terceira e última versão do plano. Pedido do usuário ao aprovar: talentos que surgem da combinação de duas árvores, e animação ao selecionar um talento.

O que entrou: a simulação mede builds por ramo (`--ramos`); os seis ramos refeitos com a mesma forma (raiz, bifurcação, junção, final); seis regras novas de combate para os talentos finais (`cloneShield`, `stunnedAlwaysCrit`, `rollTwice`, `surviveForm`, `techOverflow`, e a queda evitada da equipe); seis talentos de combinação em anel (`requiresAll`, mais `lowHpRollWeights`); a tela mostra a combinação no pé dos dois ramos; animações de compra; migração que devolve os pontos gastos (`withNewTree`).

**Medição de antes** (árvore da v0.70.0; História, 300 runs, seed 2; Médio/Difícil): padrão (o mais barato) 88/39; Clones 87/44; Pegadinhas **67/18**; Laços 78/38; Sapos 89/47; Kyuubi 88/44; Rasengan 90/48. Diferença entre a melhor e a pior build de um ramo: 22,7 pontos no Médio e 30,6 no Difícil. Pegadinhas era o ramo fraco, não havia um ramo dominante sozinho.

**O que a medição ensinou** (cada linha foi uma rodada de simulação):
- Quase toda run que perde cai no **Haku** (fim do primeiro arco), antes de Sapos, Kyuubi e Rasengan abrirem. A build "focada" nesses três joga o primeiro arco igual ao bot padrão: a diferença entre elas e o padrão é ruído mais o que vem depois. A comparação que decide é entre Clones, Pegadinhas e Laços.
- A primeira versão da árvore nova levou a Shuriken das sombras para uma combinação e Pegadinhas caiu para 50/12: sem ela o ramo só atordoa. A Shuriken voltou a ser a junção do ramo.
- Atordoar mais confiável (+15% de chance) e trocar o lado da bifurcação não mexeram em Pegadinhas (63/18 e 60/16). **Esquiva** mexeu: 8% → 15% → 20% na raiz deu 63 → 76 → 82 no Médio.
- Tirar o clone a mais da raiz de Clones não derrubou a build padrão: o peso estava no **Rendan** (até 28 de dano por 3 de chakra, mais 20% por nível). Com o Rendan até +2 golpes e a Shuriken sem espera, Clones e Pegadinhas se aproximaram.

**Medição de depois** (árvore da v0.71.0, mesma simulação):

| Build | Médio | Difícil |
|---|---|---|
| padrão (o mais barato) | 82 | 36 |
| Clones | 91,3 | 52,7 |
| Pegadinhas | 81 | 46,7 |
| Laços | 89,3 | 49 |
| Sapos | 83,3 | 38 |
| Kyuubi | 85,7 | 42,7 |
| Rasengan | 84 | 39,7 |
| Clones + Pegadinhas | 83 | 36,7 |
| Pegadinhas + Laços | 85,7 | 38 |
| Laços + Sapos | 89,3 | 49 |
| Sapos + Kyuubi | 85,3 | 42,7 |
| Kyuubi + Rasengan | 85,7 | 43 |
| Rasengan + Clones | 91,3 | 52,7 |

Diferença entre a melhor e a pior build de um ramo: **10,3 pontos no Médio e 14,7 no Difícil** (era 22,7 e 30,6). **O alvo de 5 pontos não foi atingido.** Com 300 runs, o erro de cada número é de uns 3 pontos, então parte da diferença é ruído, mas não toda: Clones e Laços ficam à frente porque abrem cedo e ajudam contra o Haku. As builds de par, na maioria, repetem o ramo que abre primeiro: a combinação custa as duas junções e só chega tarde, depois de onde as runs caem. Parei de afinar aqui para não empilhar números sem o usuário ([decisoes.md](decisoes.md) item 28).

Simulação padrão (`npm run sim:jornada -- 300 2`), v0.70.0 → v0.71.0, Médio/Difícil/Hardcore: **História 87/43/18 → 82/36/15**. O Caminho Ninja não usa a árvore do Naruto (Comum 71/36/11, prodígio 78/40/12, Uchiha 66/25/8, Hyuuga 71/36/11). A História ficou um pouco mais difícil para o bot padrão, que compra o mais barato: o Rendan mais fraco pesa. Nada foi compensado.

Decidido sozinho (o usuário revisa): os efeitos e custos de todos os nós; quais ramos se combinam (anel) e o efeito de cada combinação; o talento final de cada ramo; a combinação pedir a junção (linha 3) e custar 2; Rendan até +2 golpes (era +3) e +15% por nível (era 20%); Shuriken das sombras sem espera e com 85% de acerto (era espera 1 e 80%); Harem com 85% de acerto e 50% de atordoar (era 75% e 40%); a migração devolver todos os pontos gastos e manter os níveis do Rasengan; os kanji dos ramos (todos do recorte).

Verificado no navegador (PC): a árvore com as combinações no pé dos dois ramos, a compra de talentos e o cartão da combinação. Não verificado: as animações quadro a quadro (o kanji do talento final, o risco da bifurcação), a árvore no celular e os talentos finais dentro de uma luta jogada à mão (só pelos testes).

## Revisão da História, parte 2: narrativa, cenas e progressão canônica (v0.70.0, 14/11/2026)

Segunda das três versões do plano aprovado. Pedidos do usuário ao aprovar: toda escolha com pelo menos 2 opções; talentos de combinação entre árvores (fica para a parte 3); melhoria visual com animação nas interações.

O que entrou: pilha de formas (a forma temporária sai sem levar a permanente: era o bug da determinação contra o Neji); ações de roteiro `effect`, `boost`, `teach` e a condição `ifNot`; evento em etapas na mesma parada, com a lista do que a escolha deu; Kage Bunshin pelo pergaminho e Mil Clones depois do Mizuki, como marcos; Colar do Primeiro Hokage entregue pela Tsunade; falas reescritas; Gaara com o henge em raposa e a Cabeçada do jogador; teste do sino em campo, com "Lição"; cinco sequências de eventos juntadas (54 → 48 paradas) e evento seguido de evento sem voltar à trilha; opções sem a consequência entre parênteses e faixa "O que mudou"; 13 eventos da História e 2 do Caminho Ninja ganharam a segunda opção; cena de relíquia de história; retratos de forma; movimento das interações; migração de saves (`withMergedStops`).

Decidido sozinho (o usuário revisa, [decisoes.md](decisoes.md) item 27):
- **Aberturas de luta podem ser só fala.** O plano dizia fundir toda fala de abertura numa regra com efeito; ficou "a abertura e o fecho podem vir sozinhos, toda interrupção no meio muda algo" (teste em `tests/roteiro.test.ts`). Ganharam efeito na abertura só as que tinham um natural: névoa do Zabuza e espelhos do Haku (+20% de esquiva por 2 turnos), capanga atordoado pela besta do Inari, esquiva de quem viu o Lee (+20% por 3 turnos).
- **No meio da luta**: mordida do Orochimaru atordoa o Sasuke por 2 turnos; 64 palmas do Neji na rodada 2 (bloqueio de chakra por 2 turnos, novo); Kabuto cura 15% a 25% do HP; o primeiro Rasengan atordoa o Kabuto por 2 turnos. A fala do disfarce dos Ninjas da Grama saiu.
- **Gaara**: raposa com status ×1,15 e Presas da raposa (22 de dano, atordoar 50%); Cabeçada com 10 de dano e 100% de acerto; o gatilho da raposa em 50% do Shukaku (era a cabeçada do narrador em 30%); rede de segurança em 15%.
- **Sino**: quedas em 75/50/25% do Kakashi e limite na rodada 5 (era fim em 50% ou na rodada 4). A equipe derrubada pelo roteiro saía com 30% do HP para os Irmãos Demônio (História 67/29/12 no meio do caminho); por isso **a lição não custa HP nem chakra**: a equipe sai como entrou.
- **Mil Clones grátis**, e o talento `tTajuu` virou +20% de dano na técnica (mesmo custo; a parte 3 refaz o ramo e devolve os pontos).
- **Colar garantido** na cena dos Sannin (antes, 50% de chance por chefe vencido).
- **Segunda opção de cada cena e treino**: a primeira opção mantém o prêmio que a cena dava; a segunda vale parecido, em outra moeda. Os Sannin davam cura total e +1 ponto: as duas opções mantêm o ponto. Treinos: +40 XP certos com −10% do HP (−15% no Rasengan III), contra o ponto de talento do minijogo.
- **Kanji da Lição**: 修, que já estava no recorte da fonte (o 教 pediria baixar a fonte de novo).
- **Contagem de paradas**: 48, não as 49 do plano (erro de conta do plano).

Simulação (`npm run sim:jornada -- 300 2`), v0.69.0 → v0.70.0, Médio/Difícil/Hardcore: **História 90/60/27 → 87/43/18**; Fácil 100%. O Caminho Ninja não foi mexido. A História ficou mais difícil no Difícil e no Hardcore; onde o bot para no Difícil: Haku 22%, Trio da Chuva 15%, Kiba 8%, Neji 7%. O bot escolhe sempre a primeira opção dos eventos (o prêmio de antes) e não usa a Cabeçada (a cena do Gaara acontece pela rede de segurança). Nada foi compensado.

Não verificado no navegador: as animações dentro da luta (entrada e saída de forma, banner da Lição, a raposa) e a cena do colar. Verificado: o pergaminho, a faixa "O que mudou" no celular e no PC, a cena da bandana, a Formatura emendada no Time 7 e o carimbo.

## Revisão da História, parte 1: combate de equipe e economia (v0.69.0, 13/11/2026)

Pedido do usuário depois de testar a v0.68: revisão ampla da História em três versões (plano aprovado: 1. combate e economia; 2. narrativa, cenas e progressão canônica; 3. árvores do Naruto), parando ao fim de cada uma. Decidido com ele: controle com no mínimo 2 turnos para todos (aliados e inimigos), com trava e chances um pouco menores; regras de combate e os 60 ryō valem nos dois modos.

O que entrou: atordoar e bloqueio de chakra duram no mínimo 2 turnos (`combat.minControlTurns`); quem sai do atordoamento fica firme por 1 turno próprio (`combat.stunImmunityTurns`); **Levantar** como ação de qualquer integrante da equipe (gasta o turno, 15% do HP), sem valer para inimigos; Primeiros socorros da Sakura (35%); IA por valor útil (não desperdiça golpe forte em alvo quase caído, dá valor a efeitos, usa controle em área e o Kuchiyose, não reaplica controle); moveset de 6; 60 ryō iniciais.

Decidido sozinho (o usuário revisa): Levantar com 15% do HP; Primeiros socorros com 35%, 6 de chakra e espera 2; trava de 1 turno e só para o atordoamento (o bloqueio de chakra não tem); chances de atordoar das técnicas com dano × 0,8 arredondado (50→40, 45→35, 40→30, 35→30, 30→25, 25→20, 20→15, 15→10), controle puro igual; quem cai pelo roteiro (Iruka, Sasuke contra o Haku) não pode ser levantado naquela luta; suporte sem técnica levanta o protagonista sempre e outro suporte só com 40% do HP ou mais; ninguém levanta se um golpe encerra a luta; pesos da IA (derrubar soma a ameaça do alvo, bloqueio de chakra vale metade do atordoar, tático dá 1,5× ao controle puro, custo de chakra de 0,3 a 0,8 por ponto conforme o chakra que sobra); botões mais baixos na luta com 5 ou 6 técnicas.

Simulação (`npm run sim:jornada -- 300 2`), v0.68.1 → v0.69.0, Médio/Difícil/Hardcore: História 82/37/11 → 90/60/27; Comum 62/21/5 → 70/35/9; prodígio 69/28/9 → 77/39/11; Uchiha 60/21/6 → 66/26/9; Hyuuga 63/22/5 → 72/33/6. Fácil não muda (98–100%). **O jogo ficou mais fácil nos dois modos**, e nada foi compensado. De onde vem: sem os 60 ryō (mesma versão, `startRyo: 0`), Médio/Difícil ficam em História 86/60, Comum 68/26, prodígio 73/27, Uchiha 61/22, Hyuuga 68/25. Ou seja, no Caminho Ninja quase todo o ganho do Difícil vem dos 60 ryō (kit ou relíquia a mais no começo); na História, o salto do Difícil (37 → 60) vem das regras de combate (equipe que se levanta e IA que não desperdiça). A redução das chances de atordoar quase não pesa (com as chances antigas: História 90/64, Comum 69/38). Alavancas para o usuário escolher: força dos inimigos por dificuldade (`enemyStrength`, `storyStrength`), HP do Levantar, ryō inicial só na História.

Dois testes de roteiro que jogam a luta inteira com a IA trocaram de semente (Gaara e Kimimaro): o cenário do teste (Naruto sem talentos) já vencia o Gaara em só 4 de 30 sementes antes; agora 2 de 30. Não é o cenário de uma run real, mas mostra que a luta solo do Gaara ficou um pouco mais dura com o atordoamento de 2 turnos do Caixão de areia.

## Óculos de aviador do Naruto (v0.68.1, 13/11/2026)

Pedido do usuário: o Naruto começa com os **óculos de aviador**, que viram a **Bandana do Iruka** depois da Formatura e são mais fracos que ela. Decidido sozinho (o usuário revisa): os números dos óculos (+5 de HP máximo e +10% de dano abaixo de 50% do HP, metade da bandana em cada efeito, mantendo a mesma família de bônus para a troca parecer evolução); a troca acontece nas duas escolhas da Formatura (efeito de evento `storyRelic`, campo `storyEvolves`); id novo `aviatorGoggles`, porque `goggles` já é a relíquia comum Óculos de aprendiz; a evolução passou a somar ao HP atual só a diferença para a relíquia que saiu (antes o Colar somava os 20 inteiros por cima dos 10 da bandana); saves antigos com a bandana ficam com ela. Simulação da História (`npm run sim:jornada -- 300 2`), antes → depois: Fácil 100 → 100%, Médio 82 → 82%, Difícil 37 → 37%, Hardcore 12 → 11%. Só a luta com o Mizuki usa os óculos, então quase nada muda.

## A jornada do Naruto: cronologia categorizada (v0.68.0, 13/11/2026)

Pedido do usuário: as diretrizes "Jornada do Naruto" (a História é a jornada dele, não uma enciclopédia do mangá; entra o que ele vive, presencia ou descobre; eventos categorizados). Comparado com a cronologia anterior e adaptado com o usuário ponto a ponto:
- **Categorias**: presenciado sem escolha e narrativo com escolha.
- **Quarteto do Som**: as separações viram cenas.
- **Tanzaku**: o Kabuto é o chefe; os Sannin são presenciados.
- **Kimimaro**: o Lee chega e o Naruto segue.
- **Gaara**: luta em três fases.
- **Neji**: a promessa à Hinata dá determinação na luta.
- **Rasengan**: três treinos.
- **Cenas**: todas as novas entram.
- **O que sai**: o ataque ao hospital (o Naruto não estava lá) e a emboscada no lago.

Antes disso, também com o usuário:
- o Iruka cai protegendo o Naruto no Mizuki;
- o teste do sino vira derrota inevitável, que libera a raiz dos Laços;
- o encontro com o Haku na floresta;
- o Sharingan do Sasuke como marco;
- os mercenários do Gatō dentro da luta do Haku.

A fonte única é [cronologia.md](jornada/cronologia.md). Motor: categoria de evento, derrota inevitável, formas com modificadores, ação `leave`, reserva com repetição, e a migração de save pelo id da parada (`withJourney`).

Decidido sozinho: as recompensas das cenas e treinos novos (+1 ponto, kits, XP), as falas e textos, as fichas do Iruka, dos mercenários e do Gaara exausto, e os limiares dos gatilhos.

Simulação (`npm run sim:jornada -- 1000 2`), vitória da História; o Caminho Ninja ficou idêntico:

| Versão | Fácil | Médio | Difícil | Hardcore |
|---|---|---|---|---|
| v0.67.0 (× 1,1) | 100 | 87 | 46 | 14 |
| v0.68.0 com × 1,1 | 100 | 95 | 70 | 40 |
| v0.68.0 com × 1,2 (escolhido) | 100 | 81 | 40 | 13 |
| v0.68.0 com × 1,3 (testado) | 100 | 61 | 14 | 3 |

Saíram 5 lutas de desgaste e as cenas dão cura, pontos e kits. O usuário escolheu × 1,2, que volta perto do equilíbrio da v0.67.0.

## A História canônica do Naruto (v0.67.0, 12/11/2026)

Pedido do usuário: a História fiel aos momentos fundamentais do mangá e divertida de jogar; a árvore decide como o Naruto cresce, nunca se o cânone acontece. Decidido com o usuário:
- Kyuubi quando o Sasuke cai (Haku), com o desmaio só narrativo;
- Gaara em fases numa luta só, com o Gamabunta aliado;
- Kuchiyose com sapo sorteado;
- Orochimaru como parada nova de resistir;
- Vale do Fim vencido com o Sasuke a 20%, e ele parte;
- sem a Ōdama Rasengan, que não pertence ao Naruto clássico;
- a força da História mantida em × 1,1.

O que entrou:
- **Motor**: ação `knock`, condição de marca nas regras, formas temporárias e com técnicas a mais, técnica sorteada (`roll`, pesos por talento), finalizador garantido na luta, e a IA fechando com o finalizador (concentra chakra se faltar).
- **Momentos** (tabela em [historia.md](jornada/cronologia.md#cronologia-adaptada)):
  - o Kakashi solto contra o Zabuza, no lugar da Sakura;
  - o Sasuke cai e a Kyuubi desperta no Haku;
  - Orochimaru e o selo do Sasuke;
  - a Kyuubi contra o Neji;
  - Shukaku e Gamabunta;
  - o Rasengan como finalizador no Kabuto;
  - reforços em ondas contra o Kimimaro;
  - selo nível 2 contra o manto de uma cauda no Vale.
- **Marcos**: Kuchiyose (contrato com os sapos) e Rasengan (treino com o Jiraiya). A marca `kyuubiAwakened` vem do Haku.
- **Árvore do Naruto**: as raízes de Sapos, Kyuubi e Rasengan são dadas pela história. Os Sapos mexem no sorteio do Kuchiyose. O talento final do Rasengan é o Rasengan da Kyuubi. Os talentos finais ganharam marca na tela.
- **Migração de save**: a parada nova desloca o Exame, quem já passou do Haku ganha a marca da Kyuubi, e os nós que mudaram devolvem os pontos.

Decidido sozinho: os números das formas (Kyuubi × 1,25, manto de uma cauda × 1,35, selo × 1,3 por 4 turnos, selo nível 2 × 1,2), os pesos do Kuchiyose (girinos 30, Gamakichi 35, Gamatatsu 25, Gamabunta 10) e dos talentos dos Sapos, as fichas do Kakashi aliado, do Gamabunta e do Shukaku, os retratos desenhados do Gamabunta e do Shukaku, as falas (escritas por mim, sem transcrever o mangá), os limiares de cada gatilho, e a Sakura saindo para o Kakashi entrar (cada lado tem no máximo 3 lutadores).

Simulação (`npm run sim:jornada -- 1000 2`), vitória v0.66.0 → v0.67.0. O Caminho Ninja ficou idêntico.

| Run | Fácil | Médio | Difícil | Hardcore |
|---|---|---|---|---|
| História | 99 → 100 | 62 → **87** | 18 → 46 | 3 → 14 |

Testado à parte (500 runs): História × 1,18 → 100/69/20/2; × 1,24 → 100/49/5/0. O usuário preferiu manter × 1,1: a História fica acima do alvo, mais festiva.

## Roteiro de luta e marcos da história (v0.66.0, 12/11/2026)

Pedido do usuário: a História fiel aos acontecimentos fundamentais do mangá, separando progressão narrativa obrigatória de personalização. A proposta de arquitetura foi aprovada, e esta versão entra só com a infraestrutura, sem mudar o conteúdo (a História canônica será discutida antes da v0.67.0):
- **Roteiro de luta** (`src/core/jornada/script.ts`): regras "quando → faça" no dado da parada. Gatilhos: abertura, rodada, HP abaixo de X%, alguém caiu, técnica usada. Ações: fala, forma, entrar, trocar de lutador, curar, marca na run, fim roteirizado. O motor confere em pontos fixos (abertura, perda de HP, virada de rodada, depois da técnica) e cada regra dispara uma vez.
- **Formas** nas fichas (transformações); **finalizador** como condição de vitória.
- **Marcos da história** (`grants` na campanha) no lugar do `stageTechniques`: o Chidori do Sasuke migrou sem mudar nada. Efeito de evento novo `learn`.
- Os sinos do Kakashi ganharam falas pelo roteiro (prova do formato).

Decidido sozinho: o lutador que entra age a partir da rodada seguinte; quem entra pelo roteiro não vira membro da equipe; os marcos valem só na História; os textos das falas dos sinos.

Simulação (`npm run sim:jornada -- 1000 2`): idêntica à da v0.65.0 (as falas não mexem no combate).

## Jornada mais forte e classes niveladas (v0.65.0, 12/11/2026)

Pedido do usuário (item 12): tudo um pouco mais forte na Jornada, sobretudo a História, e o Hardcore acima do Difícil. Números escolhidos pelo usuário entre conjuntos simulados:
- força dos inimigos (`enemyStrength`) 98/120/136/136% → **100/125/140/150%** (Fácil/Médio/Difícil/Hardcore);
- multiplicador novo da História (`storyStrength`) **× 1,1** por cima da dificuldade;
- ajuste por classe (`jornada.hero.adjust`), pedido do usuário depois de ver o desnível: Comum +15 HP, +4 chakra, +1 taijutsu e +1 ninjutsu; Prodígio −10 HP e −3 taijutsu (alvo dele: perto de 70% no Médio); o ajuste do Hyuuga da v0.64.0 saiu (o −1 de taijutsu e −5 de HP testados anulavam o +1 e +5).

A curva é muito sensível: o Médio de 1,2 para 1,3, igual para tudo, derrubava a História para 77% e o Comum para 38% (300 runs). Por isso a História ganhou multiplicador próprio e as classes, ajuste próprio. O experimento com as fichas trocadas só na memória não recalculava o crescimento por nível; com o crescimento real, −4 de taijutsu levava o Prodígio a 56%, e o ajuste final ficou em −3.

Simulação (`npm run sim:jornada -- 1000 2`), vitória v0.64.0 → v0.65.0:

| Run | Fácil | Médio | Difícil | Hardcore |
|---|---|---|---|---|
| História | 100 → 99 | 92 → **62** | 60 → 18 | 54 → 3 |
| Comum | 98 → 98 | 62 → **60** | 26 → 22 | 21 → 7 |
| Prodígio | 100 → 100 | 95 → **70** | 65 → 29 | 60 → 8 |
| Uchiha | 100 → 99 | 72 → **61** | 29 → 19 | 22 → 4 |
| Hyuuga | 100 → 99 | 82 → **61** | 42 → 26 | 35 → 7 |

O Médio ficou todo no alvo (60–70%). O Hardcore ficou bem difícil (3 a 8%), dentro do que o usuário já aceitou para o modo.

## Origens e classes numa base só (v0.64.0, 12/11/2026)

Pedido do usuário (item 22, unificação completa com status derivados; item 10, tabelas geradas). As classes do Caminho Ninja saem do bloco `jornada` das origens (`src/data/lineages.ts`) e os status do protagonista vêm da fórmula `originScale` (ataques × 0,75, resistências × 0,7, HP e chakra × 1, speed + 1; crescimento por nível proporcional ao status inicial). Decidido sozinho: os números da fórmula (calibrados pela média dos protagonistas de antes), deixar de fora os personagens da História e as fichas de suporte, e a lore das origens sair da tabela para uma lista (a tabela agora é gerada).

Protagonistas antes → depois (HP, chakra, speed, tai/nin/gen, res. física/mental):
- Comum: 100, 30, 11, 9/9/4, 7/6 → 100, 32, 11, 9/9/3, 7/6
- Prodígio: 115, 22, 13, 12/0/0, 8/5 → 110, 22, 14, 13/0/0, 8/5
- Uchiha: 105, 32, 12, 10/12/8, 7/8 → 100, 28, 12, 7/9/9, 7/7
- Hyuuga: 105, 26, 12, 12/6/4, 8/7 → 100, 28, 13, 11/4/4, 7/7

Simulação (`npm run sim:origens -- --runs 1000 --seed 2`): o Roleta ficou idêntico. Jornada (`npm run sim:jornada -- 1000 2`), vitória v0.63.0 → v0.64.0 (a História não muda: os personagens dela são escritos à mão):

| Classe | Fácil | Médio | Difícil | Hardcore |
|---|---|---|---|---|
| Comum | 98 → 98 | 61 → 62 | 24 → 26 | 21 → 21 |
| Prodígio | 100 → 100 | 92 → 95 | 61 → 65 | 54 → 60 |
| Uchiha | 100 → 99 | 66 → **40** | 21 → 6 | 15 → 4 |
| Hyuuga | 100 → 100 | 81 → 74 | 41 → 30 | 34 → 25 |

O Uchiha da origem distribui os ataques por igual (10/12/13), e na Jornada as técnicas dele (Bola de Fogo, Sharingan) são de ninjutsu e taijutsu: com 7/9/9 o dano cai muito. O Hyuuga perdeu taijutsu e HP.

**Ajuste por classe** (escolhido pelo usuário entre as opções): o Uchiha volta ao perfil de antes (+5 HP, +4 chakra, +3 taijutsu, +3 ninjutsu, −1 genjutsu, +1 res. mental → 105, 32, 10/12/8, 7/8) e o Hyuuga ganha +1 taijutsu e +5 HP (105, 12/4/4). Vitória com o ajuste (Fácil/Médio/Difícil/Hardcore): Uchiha 100/72/29/22 (antes da base única 100/66/21/15) e Hyuuga 100/82/42/35 (100/81/41/34). O Uchiha passou um pouco do de antes porque o crescimento por nível agora vem da fórmula (taijutsu 1, ninjutsu 1,2, HP 8,4 por nível, contra 0,9, 1,1 e 7 da tabela antiga). Comum e Prodígio não mudam com o ajuste.

## Conquistas com ícone e avatar editável (v0.63.0, 12/11/2026)

Pedido do usuário (itens 18 e 16): ícone próprio por conquista, por enquanto desenhado por mim, e avatar escolhido entre os personagens jogáveis já liberados, em SVG por enquanto. Decidido sozinho: o ícone de cada conquista (as vitórias por origem usam o símbolo do clã; desenho novo do sino), o que libera cada avatar (origens jogadas ou vencidas no Roleta; na Jornada, Naruto, Uchiha, Hyuuga e o visual do Sasuke pelas conquistas) e onde ele aparece (Ficha do ninja do PC e topo do Registro ninja). Sem mudança de regra nem de balanceamento.

## Loja da Jornada: atualizar relíquias e maldição do mercador (v0.62.0, 12/11/2026)

Pedido do usuário (item 14): botão pago para atualizar as relíquias da loja, mais caro a cada uso; estoque novo e melhor a cada estágio; comprar não encarece; "cada compra encarece" vira efeito de um evento de má sorte, que sai por outro evento, por um item da loja ou no fim da run. Números propostos por mim e aprovados pelo usuário: Atualizar 20 ryō (+15 por uso, volta no estágio novo), pesos da prateleira 50/33/17 → 40/37/23 → 30/40/30, Amuleto de purificação 60 ryō, maldição +10% por compra, Sino do mercador (primeira atualização do estágio grátis). Decidido sozinho: os eventos novos (Mercador de mau agouro e Santuário na estrada) só no Caminho Ninja, porque a História tem eventos fixos; a maldição segue nos ciclos do infinito; as relíquias da prateleira anterior não voltam ao atualizar, se houver outras.

Simulação (`npm run sim:jornada -- 1000 2`), vitória v0.61.0 → v0.62.0. O bot compra a relíquia mais barata, não atualiza e escolhe a primeira opção dos eventos (aceita a barganha e se purifica):

| Run | Fácil | Médio | Difícil | Hardcore |
|---|---|---|---|---|
| História | 100 → 100 | 90 → 92 | 61 → 60 | 51 → 54 |
| Comum | 98 → 98 | 58 → 61 | 23 → 24 | 19 → 21 |
| Prodígio | 100 → 100 | 91 → 92 | 59 → 61 | 52 → 54 |
| Uchiha | 99 → 100 | 65 → 66 | 19 → 21 | 16 → 15 |
| Hyuuga | 100 → 100 | 80 → 81 | 39 → 41 | 32 → 34 |

Até 3 pontos a mais, quase tudo pelo fim do encarecimento por compra. Nada foi compensado.

## Decisões do usuário e cura depois da luta no Roleta (v0.61.0, 12/11/2026)

O usuário decidiu os itens parados de `decisoes.md`: loja com "atualizar relíquias" (14), base única de origens e classes (22), classes novas na Jornada como protagonistas e suportes (11), ícones próprios das conquistas (18), avatar com os personagens liberados (16), símbolos que faltam esperam as imagens dele (15), perfil fase 2 e 3 depois do 1.0 (8) e Pesos de treino como ativa do prodígio descartado (5). O que entrou nesta versão:
- **Cura depois da vitória** (decidido com o usuário): a cura total do Roleta passou do começo da luta para o fim da vitória. O que acontece entre as lutas chega na seguinte.
- **Akatsuki** (decidido com o usuário): o corte de metade do HP e do chakra volta a valer, porque a luta seguinte não cura mais.
- **Cupom do Ichiraku no Roleta** (efeito escolhido pelo usuário, número decidido sozinho): começa a luta com 20% de HP e de chakra acima do máximo, em vez de recuperar 10% depois da vitória. O excedente só se gasta: cura, regeneração, Concentrar e pílula param no máximo e não o tiram. A Jornada não mudou.
- **Código morto** (decidido com o usuário): saíram a roleta de recompensa (`applyRoletaReward`, `applyJackpot`, `rewardRelic`, `rewardTierFor`, `autoRoletaReward`, `roletaRewards`) e o rótulo "Recompensa comum/rara" da trilha e da dica da categoria, que virou "Relíquia da vitória".
- **XP da vitória na Jornada** (bug, decidido sozinho): a tela mostrava o XP sem os bônus de talentos e relíquias; agora mostra o ganho de verdade.

Simulação (`npm run sim:origens -- --runs 1000 --seed 2`), vence o 1º ciclo, v0.60.0 → v0.61.0:

| Origem | Médio | Difícil |
|---|---|---|
| Comum | 42 → 48 | 14 → 16 |
| Akimichi | 73 → 76 | 43 → 47 |
| Inuzuka | 73 → 74 | 36 → 41 |
| Prodígio | 85 → 85 | 60 → 63 |
| Uchiha | 32 → 40 | 10 → 11 |
| Hyuuga | 60 → 64 | 25 → 29 |
| Uzumaki | 68 → 71 | 32 → 35 |
| Senju | 85 → 87 | 58 → 61 |

O Cupom acima do máximo vale mais que a cura de 10% de antes, e a Akatsuki voltar a doer não chega a compensar. Nada foi compensado.

## Confiabilidade, acessibilidade e offline (v0.60.0, 11/11/2026)

Pedido do usuário: analisar o jogo como produto e escolher as melhorias. Escolhido: corrigir bugs que mudam a regra ou perdem dados, tirar do alcance só do mouse a informação que vive nas dicas, e cumprir o princípio de PWA offline. Balanceamento, visual e composição ficaram de fora (aguardam o usuário).

**Bugs de regra** (testes antes da correção; simulação `npm run sim:origens -- --runs 1000 --seed 2`):
- **Turno sem chakra no Roleta** (decidido sozinho, é bug): quando a técnica escolhida ficava sem chakra (a manutenção dos Portões cobra depois da escolha), o turno se repetia numa cópia: queimar e veneno doíam duas vezes, os efeitos perdiam 2 turnos, e a queda ou a Vontade do Fogo caíam na cópia. Agora concentra no mesmo turno.
- **Juventude do Prodígio** (decidido com o usuário): o +5% de crítico era somado na ficha e de novo na luta (10%). Agora 5%, como no doc e no texto da passiva. `youthCrit` saiu do `roleta/balance.ts`; vale `passives.youth.critBonus`.
- **Natureza silenciosa na Jornada** (decidido sozinho, é bug): o carregamento zerava a natureza de Hyuuga e Prodígio (sobra da v0.43.0, quando eles não tinham elemento); um F5 tirava a vantagem elemental de vez. Saves afetados recebem a da seed.

Simulação do Roleta, vitória no 1º ciclo (Médio / Difícil), antes → sem o turno repetido → com a Juventude em 5%:

| Origem | Médio | Difícil |
|---|---|---|
| Comum | 42 → 42 → 42 | 14 → 14 → 14 |
| Akimichi | 73 → 73 → 73 | 43 → 43 → 43 |
| Inuzuka | 73 → 73 → 73 | 36 → 36 → 36 |
| Prodígio | 85 → 86 → 85 | 62 → 66 → 60 |
| Uchiha | 33 → 33 → 32 | 10 → 10 → 10 |
| Hyuuga | 59 → 60 → 60 | 24 → 24 → 25 |
| Uzumaki | 66 → 67 → 68 | 31 → 31 → 32 |
| Senju | 85 → 85 → 85 | 58 → 58 → 58 |

Hardcore do Prodígio 47 → 46 → 44%; as outras células do Hardcore variam até 2 pontos. Nada foi compensado.

**Dados do jogador**: Hardcore liberado guardado no perfil (o histórico guarda só 100 runs); dado corrompido vai para `<chave>_backup` antes de ser sobrescrito; falha ao salvar a Jornada avisa; a Jornada antiga só é trocada quando a nova é salva; uma exceção numa tela mostra um aviso e volta ao Portão (antes a interface congelava). Detalhes em [perfil.md](base/perfil.md) e [jornada/run.md](jornada/run.md#salvamento).

## Staging com auto-merge e versão y/z (processo, 18/11/2026)

Pedido do usuário: uma camada `staging` abaixo do `master` que recebe sozinha o que os agentes aprovaram, para juntar mudanças pequenas em releases maiores (y) e deixar o z para hotfix; o v1.0.0 sai do staging em breve. Decidido com ele: staging já, mantendo o nome `master`; auto-merge com CI verde e revisão cruzada aprovada; preview em `/staging/`; a release é decisão dele, com sugestão do agente. Regras em [processo/fluxo.md](processo/fluxo.md).

Decidido sem o usuário, para revisar: fragmentos em `changelog.d/` no lugar de editar o `CHANGELOG.md` a cada PR (evita conflito entre merges seguidos); sugestão de release com um item de peso alto ou 8 itens; proteção do staging sem exigir branch atualizada; segredo `STAGING_TOKEN` (token do dono), porque merge e PR feitos com o `GITHUB_TOKEN` não disparam a CI nem o preview. Achado: a proteção do `master` não exigia nenhum check, embora os docs dissessem `check` e `meta`.

## Rodadas antigas

Última rodada concluída: "rebalanceamento das origens"
 (27/10/2026) foi implementada na v0.18.0: 25% de HP e chakra por vitória, controles com tenacidade e vulnerabilidade, barreiras como escudo (ação de turno), ilusões de dano do Uchiha e Sharingan grátis, Possessão do Yamanaka, Gênio do Nara, Determinação mais forte e nerf do prodígio, Akimichi, Inuzuka e Uzumaki. Decisões tomadas junto: o Gênio é ativa com usos por luta (2, +1 nos níveis 4 e 7) e vale nas roletas de combate do jogador; o genjutsu de dano do Uchiha fere de verdade e o do Yamanaka é controle mental com autoferimento; controle em cadeia é contido pela tenacidade (cai por rodada), não por regra de chefe; a meta é não ter origens muito acima ou abaixo das outras.

Observação em aberto (não é mudança de design): na simulação, a fatia "nova técnica" da recompensa vale bem menos que as outras (sem ela, o comum vence ~20 pontos a mais). Vale discutir com o usuário antes de mexer.

Alvo da simulação (31/10/2026): o bot joga pior que um humano, sobretudo nas origens de kit complexo. Alvo do bot no **Médio: 60–70%**; Aburame, Nara, Yamanaka e Uchiha **50–60%**. Ajustes para chegar no alvo são propostos ao usuário com a tabela de antes e depois, nunca aplicados sozinhos.

Observação em aberto (v0.31.1): vilões 90/110/125/135% (Fácil/Médio/Difícil/Hardcore), manutenção dos dōjutsu 2 e Colônia 1 de chakra a cada 5 insetos. Campanha por origem (1000 runs, seed 2), Médio v0.31.0 → v0.31.1: Comum 87 → 73%, Nara 90 → 78%, Akimichi 88 → 73%, Yamanaka 86 → 73%, Aburame 57 → **30%**, Inuzuka 86 → 72%, prodígio 84 → 70%, Uchiha 79 → 61%, Hyuuga 84 → 70%, Uzumaki 90 → 81%. Difícil: de 17% (Uchiha) a 38% (Yamanaka, Uzumaki); Aburame 4%. Quase todas chegaram perto do alvo (60–70%); Nara (78%) e Uzumaki (81%) seguem acima, e o Aburame voltou a ficar bem abaixo (a Colônia mais fraca tirou o chakra que sustentava o Devorar). Nada foi compensado: decidir com o usuário. v0.31.2 (Devorar usa todos os insetos, deixa 40% presos e suga 5–20% do chakra máximo do vilão; bot devora também quando falta chakra para o Enxame): Aburame 30 → 37% no Médio, 4 → 6% no Difícil; as outras origens não mudam. Continua abaixo do alvo de kit complexo (50–60%); o usuário testou o Hardcore à mão e achou complicado. Próximo passo combinado: testar à mão antes de mexer de novo. v0.31.3 (Colônia passiva: 1 de dano a cada 2 insetos, até 6, e 1 de chakra a cada 5, até 3, por rodada; Enxame com 4 de dano fixo; Devorar não deixa os insetos se soltarem; Hardcore com a força do Difícil, 125%): Aburame 37 → 73% no Médio, 6 → 31% no Difícil, 0 → 4% no Hardcore. O Hardcore das outras origens subiu para 1–11% (era 0–7%). O Aburame agora está acima do alvo de kit complexo (50–60%), junto com Comum, Akimichi, Inuzuka e Yamanaka; Nara (78%) e Uzumaki (80%) seguem os mais altos. Consultar o usuário antes de mexer. v0.32.0 (Senju): 93% no Médio, 51% no Difícil, 12% no Hardcore, o mais forte de propósito, mas 1 ponto acima do teto combinado (~92%). A alavanca combinada é tirar a cura +25% da Força vital; não foi aplicada (consultar). v0.33.0 (kekkei genkai): quase nada muda na média por origem (Comum 73 → 76% no Médio; quem tem kekkei genkai é uma fatia pequena das runs). Não há linha própria na simulação para "com kekkei genkai". v0.34.0 (kit do prodígio): prodígio 68 → **91%** no Médio, 20 → 62% no Difícil, 1 → 29% no Hardcore. A Folha Furacão (2×9 por 2 de chakra desde o nível 1) e o Punho Bêbado pesaram muito: o prodígio virou a origem mais forte junto com o Senju (93%). Consultar o usuário: candidatos naturais são a Folha Furacão (dano 9 → 6, ou custo 2 → 4) e o Punho Bêbado (roleta ×0,5/×1/×1,5 sem o ×2). v0.34.2 (prodígio com Juventude, taijutsu pela metade e Punho Bêbado mais fraco; Quarteto do Som e Kabuto mais fortes; Mizuki sem se acovardar), Médio: Comum 69%, Nara 67%, Akimichi 61%, Yamanaka 70%, Aburame 60%, Inuzuka 61%, prodígio 91 → 75%, Uchiha 46%, Hyuuga 58%, Uzumaki 77%, Senju 86%. Difícil de 10% (Uchiha) a 37% (Senju); Hardcore de 1% a 10%. O Uchiha ficou abaixo do alvo de kit complexo (50–60%); prodígio, Uzumaki e Senju seguem acima. Consultar antes de mexer.

## Roteiro de contas

Roteiro de contas e progresso (combinado em 30/10/2026; a fase 1, o Laboratório `?teste` com `?seed=`, foi implementada na v0.27.0):
- **Fase 2, perfil local**: conquistas, Livro Bingo e estatísticas por origem implementados na v0.29.0 (`profile_v1`, [docs/base/perfil.md](base/perfil.md)); falta desbloqueios/personalização (títulos, skins da roleta, nome do ninja; só cosméticos). A run continua só em memória (F5 reseta).

- **Fase 3, contas opcionais**: só para sincronizar o perfil local; o jogo segue jogável offline e sem conta. Usar um serviço com login pronto (Supabase ou Firebase, a decidir), nunca guardar senha. Pede política de privacidade (LGPD) e revisar o princípio "Sem backend". A Jornada (item 7), com progressão permanente, é o motivo principal para ter contas.


## 19/11/2026 — Identidade de Ninshu Roots

O jogo adota o nome Ninshu Roots, a folha de Konoha sobre azulejo vermelho e o tema único escuro grafite. O Portão usa a arte noturna já disponível e conserva a citação sorteada.

## Staging como playground, revisão na release e delegação por área (processo, 26/11/2026)

Pedido do usuário depois da revisão do fluxo: tirar a revisão cruzada, porque o staging é um playground onde ele aceita erro, e deixar a revisão humana na passagem staging → master; o Codex fica com o visual (é melhor com o Impeccable) e o Claude com mecânica, balanceamento e estrutura; o Claude aciona o Codex local quando o pedido é visual. Contrato em [tarefas/harness-fluxo.md](tarefas/harness-fluxo.md).

Motivo, medido no GitHub: 9 dos 13 PRs anteriores entraram com `revisao-dispensada` (cota do Codex desde 21/11 e a action do Claude, que só roda com o workflow igual ao do `master`, #79), e cerca de metade entrou sem `contrato-aprovado`. Antes: portão `revisao-cruzada`, loop de correção em até 3 rodadas, etiquetas `contrato-aprovado` e `revisao-dispensada`, `aprovacao.yml`. Depois: auto-merge com `check` e `meta`; PR de processo com merge do usuário; contrato sem etiqueta (aprovação na conversa no campo `aprovado`); PR permanente com a seção "Mudanças no processo" e a revisão de IA do lote (`codex exec review`) no "prepara"; aviso do `check:escopo` quando o agente sai da sua área; `npm run delegar` (processo/delegacao.md); `docs/processo/`, skills e modelos na lista protegida (#53, em parte). Issues resolvidas: #48, #49, #50, #57, #59, #61, #62 e #79.

Decidido sem o usuário (seguindo as recomendações do contrato, que ele aprovou): um PR só; worktrees do Codex em `~/worktrees/ninja-roleta`; o Codex roda sem rede e não commita nem dá push (o 1º teste real, PR #82, mostrou que o sandbox não grava no `.git`; o Claude confere, commita e publica); o `staging.yml` passa a `pull_request_target`, para um PR não desligar a própria trava; a branch `feature/issue-<n>` continua exigindo a `correcao-automatica` posta pelo dono; a data de 02/12/2026 passa a exigir só o contrato.

## Caminho até o v1.0.0 (27/11/2026)

O usuário decidiu na revisão dos planos: o v1.0.0 sai quando houver uma entrega completa, depois de um rebalanceamento com todas as mudanças no jogo. Antes dele vêm o plano visual (lobby do Arcade e palco de combate), o harness (as issues de processo), a revisão narrativa da História feita por ele e a árvore de talentos nova; depois do 1.0 ficam os personagens e as classes novas (incluindo a versão suporte do prodígio), a campanha do Sasuke, os minijogos novos e o perfil. A release v0.97.0 saiu com o item 51 aberto, que entra no rebalanceamento final. Ordem e pendências em [decisões](decisoes.md), item 50.

## Símbolos das origens (28/11/2026)

O usuário pediu os brasões canônicos dos clãs como referência, e a folha de Konoha para o Comum. Isso substitui os motivos do item 48 (olho, chifres, borboleta, flor, besouro e folha).
- O Claude conferiu os brasões no Narutopedia: Konoha, Uchiha, Hyuuga, Nara, Akimichi, Yamanaka, Aburame, Inuzuka, Uzumaki e Senju.
- O Codex redesenhou os 12 símbolos como uma família só, numa fonte única para os selos coloridos e a roda.
- O Prodígio do taijutsu e o Jinchuuriki não são clãs e mantêm o lótus e o selo.

## Brasões fora da v0.97.0 (28/11/2026)

O usuário decidiu revisar os brasões pessoalmente, junto com uma revisão visual de cada modo, e publicar a v0.97.0 sem eles. O PR #123 foi revertido no staging: voltam os motivos antigos dos símbolos, sem a prancha `lineage-emblems` do UI Lab e sem o fragmento do changelog. A decisão pelos brasões canônicos continua valendo. O contrato `docs/tarefas/simbolos-origens.md` fica como registro, e o trabalho volta revertendo esta reversão (merge `5f15107`).

## Aventureiro e Ninja Experiente (28/11/2026)

Numa avaliação das telas de Início, Arcade, História e Campanha, o usuário decidiu trocar as quatro dificuldades por dois caminhos: Aventureiro (casual, meta 75) e Ninja Experiente (competitivo, meta 50, com infinito depois do chefe final). Também decidiu separar o save por modo, sortear classe e elemento no Ninja Experiente, liberar o Ninja Experiente por modo e começar a v1.0.0 sem dados antigos. Detalhes e ordem dos PRs em [decisões](decisoes.md), item 53.
### Calibração dos caminhos (PR `harness-dificuldade`, 28/11/2026)

Os números de cada caminho começaram como cópia dos níveis antigos (o Aventureiro com os do Fácil e o Ninja Experiente com os do Difícil) e foram calibrados para a meta nova com a proposta C, escolhida pelo usuário entre três medidas (300 runs, seed 2):
- Arcade: força dos vilões (`difficultyPower`) Aventureiro 1,3 → 1,43 e Ninja Experiente 1,12 → 1,06; ganho por nível do Aventureiro +10 HP e +2 chakra → +8 e +1.
- Jornada: recuperação depois da vitória do Aventureiro 35/10 → 25/8; força por tipo de run (`difficultyMult`) da História 1,26 → 1,34 no Aventureiro e da Campanha 1,24 → 1,38 no Aventureiro e 1,08 → 1,05 no Ninja Experiente.

| Grupo | Meta | Cópia (antes) | Proposta A | Proposta B | **C (aplicada)** |
|---|---|---|---|---|---|
| Arcade · Aventureiro | 75 | 92 (90–94) | 86 (80–91) | 84 (81–90) | **80** (73–88) |
| Arcade · Ninja Experiente | 50 | 40 (34–47) | 44 (37–51) | 50 (42–57) | **49** (42–57) |
| História · Aventureiro | 75 | 91 | 88 | 83 | **69** |
| Campanha · Aventureiro | 75 | 93 (87–99) | 84 (76–93) | 85 (76–93) | **74** (68–81) |
| Campanha · Ninja Experiente | 50 | 41 (39–44) | 49 (46–52) | 49 (46–52) | **49** (46–52) |

A História ficou 6 pontos abaixo, e as classes e origens se espalham (Inuzuka 88 e 57 no Arcade, Uzumaki 42 no Ninja Experiente, Hyuuga 81 e Comum 68 no Aventureiro da Campanha). O usuário decidiu não ajustar agora: a meta por classe sai na revisão de balanceamento dele, depois de mudar kits e classes ([decisões](decisoes.md), item 54). A guarda (`check:meta`) passa: as médias ficam dentro de ±10 e as células dentro de ±20.

### Infinito do Ninja Experiente ligado (PR `infinito-experiente`, 28/11/2026)

O infinito passou do Hardcore para o Ninja Experiente (`infinite.difficulty: 'expert'` no Arcade e na Jornada), com a pergunta de continuar na tela de vitória e a etiqueta **Infinito · ciclo N** no Registro. A vitória até o fim original não mudou. Profundidade medida, sem meta (300 runs, seed 2, até 5 ciclos; a porcentagem é das runs que vencem cada ciclo):

| Grupo (Ninja Experiente) | Ciclo 1 | Ciclo 2 | Ciclo 3 | Ciclo 4 | Ciclo 5 |
|---|---|---|---|---|---|
| Arcade, Comum | 51 | 38 | 30 | 22 | 19 |
| Arcade, Senju (o que mais cai) | 43 | 27 | 14 | 9 | 4 |
| Arcade, Hyuuga (o que não cai) | 48 | 47 | 47 | 47 | 47 |
| Campanha, Comum | 46 | 44 | 42 | 39 | 32 |
| Campanha, Uchiha | 46 | 46 | 46 | 46 | 46 |
| Campanha, Hyuuga | 50 | 50 | 49 | 49 | 48 |

Quem vence o 1º ciclo quase nunca cai depois na Campanha, e o Hyuuga não cai nem no Arcade. A escala por ciclo não aperta o bastante (item 55 das [decisões](decisoes.md)); fica para os modificadores por ciclo.



## Jokenpô do Arcade: empate joga de novo (hotfix v0.98.1, 05/12/2026)

Pedido do usuário: o jokenpô do Arcade repete no empate, como o minijogo da Campanha. O evento passa de ⅓ vitória (+2 estágios), ⅓ nada e ⅓ derrota (desvantagem de ação) para ½ e ½. Só o resultado final entra no histórico da run (decisão do usuário). Nada foi compensado. Vitória do bot até o fim original (`sim:origens`, 300 runs):

| Origem | Aventureiro, seed 2 (antes → depois) | Ninja Experiente, seed 2 (antes → depois) |
|---|---|---|
| Comum | 80 → 84 | 47 → 52 |
| Akimichi | 76 → 78 | 51 → 56 |
| Inuzuka | 83 → 90 | 55 → 55 |
| Prodígio do taijutsu | 78 → 81 | 57 → 55 |
| Uchiha | 80 → 85 | 48 → 47 |
| Hyuuga | 80 → 83 | 49 → 56 |
| Uzumaki | 79 → 81 | 54 → 51 |
| Senju | 84 → 85 | 48 → 55 |
| **Média** | **80,0 → 83,4** | **51,1 → 53,4** |

Na seed 7, as sete origens fora o Comum vão de 80,4 para 82,7 no Aventureiro e de 50,7 para 53,4 no Ninja Experiente: o efeito é de cerca de +2 a +3 pontos, e o resto da diferença por origem é ruído do sorteio. O `check:meta` passa (Arcade 83% e 57%). A meta por origem continua esperando a revisão do usuário ([decisões](decisoes.md), item 54).

## Mapa da Campanha com 7 colunas (tarefa campanha-mapa-espaco, 06/12/2026)

Pedido do usuário: as trilhas com espaço e sem parecerem coladas, como na referência dele, e o PC explorando mais a largura. Entre linhas maiores, colunas mais largas e 7 colunas, ele escolheu as 7 colunas. O mapa passa de 4 para 7 colunas (`src/data/jornada/balance.ts`), e a segunda saída de um nó só abre se a linha de cima continuar com no máximo 4 nós. O desenho ganha um desvio fixo por nó, a carta do PC rola por dentro e abre no herói, e a trilha mais longa vai até 2 vezes a mais curta (era 1,6), aprovado no contrato. Save antigo continua com o mapa de 4 colunas. Nada foi compensado. Vitória do bot (`sim:jornada`, antes → depois):

| Classe | Aventureiro, seed 2 (300) | Experiente, seed 2 (300) | Aventureiro, seed 3 (600) | Experiente, seed 3 (600) |
|---|---|---|---|---|
| Comum | 81 → 78 | 48 → 44 | 76 → 78 | 53 → 48 |
| Prodígio | 74 → 74 | 52 → 45 | 75 → 74 | 50 → 51 |
| Uchiha | 69 → 68 | 46 → 42 | 71 → 67 | 46 → 47 |
| Hyuuga | 80 → 82 | 48 → 51 | 81 → 83 | 51 → 48 |

Na seed 3, com 600 runs, todas as classes ficam na faixa do Ninja Experiente. No Aventureiro, Uchiha ficou em 67% e Hyuuga em 83%, fora da faixa de 70–80%. O `check:meta` passou essa rodada com os agregados da Jornada em 76% e 46%. Os números ficaram para a revisão de balanceamento.

## Artes das cenas da História (tarefa historia-artes, 11/12/2026)

As vagas com arte própria passam de 0 para 27 de 31. O quadro extra de Neji e Kidōmaru usa a revisão mais recente entre as duas versões da galeria (`final2/extra-neji-kidomaru-2.png`).

## História sem economia e com progressão pelo roteiro · 12/12/2026

O piloto concentra níveis, talentos e técnicas em marcos canônicos, concede provisões pelas cenas e restaura a equipe ao concluir cada luta. Em 300 partidas com seed 2, o Aventureiro passou de 70% para 73% de conclusão. Haku caiu de 12% das partidas encerradas para fora dos cinco maiores pontos de derrota. A Emboscada do Som passou a encerrar 11%. Os inimigos usam os valores da linha de base.
