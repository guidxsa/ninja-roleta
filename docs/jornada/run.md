# Run da Jornada

Estrutura de uma run: tipos de run, paradas, eventos e minijogos, caminhos, salvamento e modo infinito.

## Tipos de run

- **História** (implementada na v0.35.0): a história do Naruto, **linear**, sem escolha de caminho. Estágios, paradas e confrontos em [historia.md](historia.md).
- **Campanha** (implementado na v0.36.0): mapa ramificado, parada "desconhecido", classes e encontros variados ([caminho-ninja.md](caminho-ninja.md)). Vencido, pode seguir no [modo infinito](#modo-infinito) (v0.44.0).

## Tela de início

Cada modo tem um painel de arte e dois cards ([visual.md](../visual/menus.md#telas-de-modo)). Na Campanha, o card escolhe o caminho ([caminhos](#caminhos)).

- **Modo História**. A capa **Naruto** abre a janela da perspectiva, com a descrição, os arcos e as ações da partida. O carrossel oferece **Nova partida** com a arte do primeiro arco. Com uma História salva, **Continuar** mostra o arco e a parada atuais e retoma a aventura. A capa **Sasuke** abre os detalhes da perspectiva em desenvolvimento.
- **Modo Campanha**. **Aventureiro** abre o cardápio de classes e elementos. **Ninja Experiente** abre a janela de [classe aleatória](classes.md#classe-aleatória). Quando há uma partida salva naquele caminho, o card tem um slide com o capítulo, o estágio, a porcentagem de progresso e **Continuar aventura**. A opção retoma a partida direto.
- **Saves independentes**. A História guarda uma aventura. A Campanha guarda uma de Aventureiro e outra de Ninja Experiente. Começar de novo pede confirmação para a aventura do caminho selecionado.
- **Retrato do cardápio**: acompanha a escolha (o herói da classe, ou o Prodígio quando o Comum fica sem elemento), o mesmo que a run vai ter.

Na janela do Naruto, selecionar um arco troca a imagem e a descrição. **Visão geral** restaura a capa e a descrição da perspectiva. Os arcos marcam o progresso do jogador como **concluído** (alguma run já passou dele, pelo histórico `jornada_runs_v1`, ou a run salva o deixou para trás), **Você está aqui** (o arco da run salva), o próximo a jogar sem marca e os outros **ainda não alcançados**, desbotados. Uma nova História sempre começa no primeiro arco. A Campanha mostra o recorde do modo infinito a partir de um ciclo vencido.

A antiga entrada da Jornada (os cartões Modo História e Campanha) ficou só como cenário do UI Lab; a composição dela é a das telas de modo. A conclusão é `journeyProgress` (`src/core/jornada/run.ts`): na História, paradas feitas sobre todas; na Campanha, estágios vencidos mais as linhas andadas no mapa.

## Paradas

| Parada | O que acontece |
|---|---|
| História | Confronto do mangá, com quem estava lá (pode ser o Naruto sozinho) |
| Luta | Inimigos comuns; recompensa padrão ([progressao.md](progressao.md#recompensa-por-luta)) |
| Elite | Inimigo forte; mais ryō e XP, 1 ponto de talento e 1 relíquia ([reliquias.md](reliquias.md#de-onde-vêm)) |
| Chefe | Fim do estágio; escolher 1 de 3 relíquias de chefe, uma pode ser a evolução da inicial ([reliquias.md](reliquias.md)) |
| Evento | Duas escolhas, às vezes com minijogo; algumas dependem de escolhas anteriores |

| Descanso | Curar (+40 de HP e +12 de chakra em cada um) ou treinar (+1 ponto de talento; com a árvore completa, +30 ryō) |
| Tesouro | Relíquia sorteada pela classificação |
| Desconhecido | Só na Campanha: sorteia entre luta, evento ou outra parada |

- Na trilha, o caminho do estágio aparece inteiro abaixo de uma faixa com o local da parada atual ([visual.md](../visual.md)), com a legenda, e o retrato do herói marca a parada atual.
- Na trilha dá para abrir a árvore de talentos, o moveset e as relíquias a qualquer momento.
- **Moeda (ryō)**: toda run começa com **60 ryō** (v0.69.0, `run.startRyo`; História e Campanha, uma vez só, ao criar a run). Ganha em lutas e eventos, gasta na [loja](#loja).

## Eventos

- **Condicionais e encadeados**: uma escolha deixa uma marca na run, e a marca muda paradas seguintes (proteger o Tazuna barateia a loja do País das Ondas em 20%).
- Os eventos da História estão em [historia.md](cronologia.md#cronologia-adaptada).
- **Regras das escolhas** (v0.70.0; detalhe em [cronologia.md](cronologia.md#categorias-da-run)): toda escolha tem pelo menos 2 opções; a opção não conta a consequência, e o que ela deu aparece na faixa "O que mudou" da tela seguinte; eventos em sequência abrem um atrás do outro, sem voltar à trilha, e a run é salva a cada etapa.
- **Efeitos**: além dos de sempre, `learn` (ensina uma técnica) e `storyRelic` (relíquia de história, que toma o lugar da anterior e tem cena própria, com quem entrega).

## Minijogos

Recompensas interativas no lugar da roleta visual. Ganhar dá o prêmio do evento; perder dá um prêmio menor. A opção com minijogo mostra o ícone de carta. Os números ficam em `minigames` (`src/data/jornada/balance.ts`); a regra, em `src/core/jornada/minigames.ts`.

| Minijogo | Regra |
|---|---|
| Memória | 6 pares de selos de mão; pode errar 5 vezes |
| Sequência de selos | Decore 5 selos mostrados um a um e repita na ordem, entre 8 opções; um erro perde |
| Jokenpô | Pedra, papel ou tesoura; empate joga de novo |
| Kunai no alvo (v0.91.0) | Um marcador vai e volta sobre o alvo; toque para soltar. 3 kunai, cada uma 15% mais rápida; centro vale 2, anel 1; vence com 4 pontos. A pele **força** (bola de borracha) troca o alvo por uma barra de chakra |
| Andar sobre a água (v0.91.0) | O chakra cai sozinho e ondas empurram; cada toque sobe um degrau. Fique 8 segundos; perde com tempo demais fora da faixa. Peles: **árvore** e **balão d'água** |
| O clone verdadeiro (v0.91.0) | O verdadeiro brilha e as figuras trocam de lugar, duas a duas; toque no verdadeiro |
| Pegar o sino (v0.91.0) | Toque depois que o mestre vira a página e antes de ele levantar os olhos; tocar antes perde a rodada. Melhor de 3 |

**O caminho pesa nos 4 de tempo** (Memória, Sequência e Jokenpô são iguais nos dois):

| | Aventureiro | Ninja Experiente |
|---|---|---|
| Kunai: centro (fração da faixa; anel de 12% de cada lado) | 16% | 10% |
| Água: faixa do medidor · tempo fora tolerado | 30% · 2 s | 22% · 1,2 s |
| Clone: figuras · trocas | 3 · 4 | 4 · 7 |
| Sino: janela depois do sinal (nunca abaixo de 400 ms) | 900 ms | 550 ms |

**Status pesam** (o jogador sempre influencia o sorteio):

- Kunai: cada relíquia de kunai (Óculos, Bolsa de kunai, Kunai gêmeas, Kunai de mestre) alarga o centro em 2 pontos, até 6.
- Água: +1 ponto de faixa a cada 20 de chakra máximo do protagonista acima da ficha inicial, até 6.
- Clone: protagonista com dōjutsu (Uchiha, Hyuuga, ou a aparência do Sasuke) vê o fluxo de chakra a troca toda; um aliado com dōjutsu (Sasuke, Neji, gennin Uchiha ou Hyuuga) dá um brilho no meio das trocas.
- Sino: +20 ms de janela por ponto de speed do protagonista acima de 10, até +150 ms.

**Sem pressa** (acessibilidade): cada jogo de tempo tem uma variante sem reflexo, ligada sozinha quando o aparelho pede menos movimento e pelo botão **Sem pressa** antes de começar (a escolha fica guardada no aparelho, `calmGames`). A regra e o roteiro são os mesmos:

- Kunai: o marcador para em cada uma de 12 posições, em ordem sorteada; solte ou passe (até 4 vezes por kunai no Aventureiro e 2 no Ninja Experiente). As duas posições do meio são sempre centro.
- Água: 10 passos; concentre (sobe), mantenha ou solte (desce). A direção da próxima onda é anunciada, a força não; pode sair do ponto 2 vezes.
- Clone: uma troca por vez, descrita em texto ("Trocam 2 e 4"), com o botão Próxima.
- Sino: 5 páginas por rodada; em cada uma, espere ou pegue. Uma distração é de verdade e outra só parece.

O leitor de tela recebe só as mudanças de estado ("Afundando", "No ponto", "Agora!") numa linha `aria-live`; o tabuleiro é um botão grande, que aceita toque, Espaço ou Enter. O modo instantâneo não encurta a parte jogável. Na simulação, o bot ganha 60% dos de selos e do jokenpô, e dos de tempo 65% no Aventureiro e 55% no Ninja Experiente (`minigames.botWin`). A proposta que originou os 4 está em [proposta-minijogos.md](proposta-minijogos.md).

## Caminhos

- Os dois do Arcade ([campanha.md](../roleta/campanha.md#caminhos); [decisões](../decisoes.md), item 53), com força própria nos inimigos ([inimigos.md](inimigos.md)).
- A **História** é sempre no Aventureiro. Na **Campanha**, Escolher a classe é o Aventureiro, e a Classe aleatória, o Ninja Experiente ([classes.md](classes.md#classe-aleatória)). O caminho de cada card fica em `balance.difficulty.cards`. A Classe aleatória fica **travada** (cadeado, motivo na dica) até a primeira vitória como Aventureiro na Campanha; a liberação fica no perfil ([perfil.md](../base/perfil.md#ninja-experiente-liberado)).
- A Vontade do Fogo vem pelo caminho (v0.77.0): Aventureiro 2, Ninja Experiente 1 por run, repostas a cada ciclo do modo infinito, mais as de relíquia. Recomeça uma luta perdida.

## Salvamento

- A run **fica salva no aparelho** (`localStorage`) a cada parada. A História usa `jornada_story_v1`. A Campanha usa `jornada_path_adventurer_v1` e `jornada_path_expert_v1`. O save anterior da Campanha (`jornada_path_v1`) é lido na sua dificuldade até a primeira gravação no slot correspondente.
- Uma luta em andamento não é salva: o F5, ou o botão do Portão da Vila (torii, no cabeçalho, que volta ao menu sem recarregar), leva de volta ao começo da parada. O botão pede confirmação; ao continuar a Jornada, a run segue de onde parou.
- **Abandonar a jornada** acaba a run em derrota (entra no histórico; a Vontade do Fogo não é usada): pelo Abandonar do título do estágio, na trilha e no mapa, ou, desde a v0.57.2, pelo **Desistir** do turno do protagonista, no meio da luta. Os dois pedem confirmação.
- Recomeçar substitui a aventura salva da História ou do caminho selecionado na Campanha. A aventura anterior conta para o recorde se já avançou. A troca ocorre na primeira gravação da nova, então sair durante a escolha do nome ou a revelação mantém a antiga. Terminar encerra apenas a aventura jogada. Na **Campanha vencida** em modo infinito, o próximo ciclo já fica salvo.
- Se o aparelho não conseguir salvar (armazenamento cheio ou bloqueado), a run segue aberta e um aviso diz que fechar a página perde o progresso (uma vez por sessão).
- Ao carregar, quem tem natureza silenciosa (Hyuuga, suportes sem ninjutsu elemental; [fundamentos.md](../base/fundamentos.md#natureza)) a mantém. Saves que a perderam (até a v0.59.1 o carregamento a zerava) recebem a da seed, a mesma de uma run nova. O Prodígio não tem natureza (v0.87.1): saves de antes com elemento nele o perdem.

## Loja

Sempre aberta (v0.50.0): o botão Loja fica no HUD, no mapa, na trilha e no descanso, sem gastar parada. Não abre no meio da luta. No widescreen (v0.57.1), a loja fica aberta na coluna da build, ao lado da trilha e do mapa, no lugar do botão; abrir conta como acesso (sorteia e salva o estoque), por isso o painel só existe quando aparece.

- **Estoque**: 3 relíquias por estágio, sorteadas no primeiro acesso e salvas na run: fechar e abrir, ou recarregar a página, não troca a prateleira. Estágio novo traz estoque novo, e a chance de relíquia melhor sobe a cada estágio passado (v0.62.0; [reliquias.md](reliquias.md#de-onde-vêm)).
- **Atualizar** (v0.62.0): botão pago que sorteia de novo as relíquias à venda. As da prateleira anterior não voltam se houver outras. Custa 20 ryō, +15 a cada uso no estágio, e volta a 20 no estágio novo (`shop.refresh`, proposta). O desconto vale; o Sino do mercador deixa a primeira de cada estágio grátis. O sorteio depende da seed, do estágio e de quantas vezes foi atualizada, e fica salvo.
- **À venda**: relíquias, kits (20, 20 e 35 ryō), treino (+1 ponto de talento, 60 ryō; some com a [árvore completa](talentos.md#árvore-completa)) e tratamento (+50 de HP e +15 de chakra em cada um, 30 ryō). Com a maldição do mercador, também o **Amuleto de purificação** (60 ryō, `shop.cleansePrice`, proposta), que tira a maldição.
- **Preço** = base × (1 + 0,25 × estágios passados) × (1 − desconto), arredondado para baixo (`shop.perStage`). Os estágios somam entre os ciclos do [modo infinito](#modo-infinito). Desde a v0.62.0, comprar **não** encarece a loja. Relíquias de desconto vêm por cima, com teto de 40%.
- **Maldição do mercador** (v0.62.0): evento de má sorte da Campanha ([caminho-ninja.md](caminho-ninja.md#eventos)). Enquanto durar, cada compra encarece a loja em 10% (`shop.perPurchase`), contando só as compras desde a maldição. Sai pelo Santuário (evento), pelo Amuleto de purificação (loja) ou no fim da run; segue nos ciclos do modo infinito. Ao sair, os preços voltam ao normal.
- O treino e o tratamento não têm limite: quem segura é o preço.

## Mapa ramificado

Da Campanha ([caminho-ninja.md](caminho-ninja.md)), implementado na v0.36.0 (`src/core/jornada/map.ts`).

- Cada estágio é um mapa de **12 linhas** em 7 colunas, de baixo para cima: a linha 0 tem **3 começos**; as linhas do meio têm 2 a 4 nós; a última é o **chefe**, ligado a todos.
- Cada nó liga a 1 ou 2 nós da linha de cima, na mesma coluna ou numa vizinha (45% de chance de abrir a segunda saída). As trilhas nunca se cruzam: da esquerda para a direita, nenhum nó liga a uma coluna à esquerda do maior destino do nó anterior, e dois vizinhos podem dividir o mesmo destino. Se a linha de cima ficar com um nó só, um nó abre a segunda saída; a segunda saída não abre se a linha de cima passaria de 4 nós. Todo nó é alcançável e tem saída. Depois de cada parada, o jogador escolhe a próxima entre as ligadas à atual (tarefas campanha-mapa-trilhas e campanha-mapa-espaco, 06/12/2026; as 7 colunas espalham os ramos pela largura da carta).
- Regras de linha: a linha 0 só tem lutas; a linha 6 só tesouros (um por rota); a penúltima só descansos; elite a partir da linha 2; descanso a partir da linha 3.
- Pesos dos outros nós: luta 53, desconhecido 22, elite 12, descanso 8.
- **Desconhecido**: ao entrar, vira evento (55%), luta (35%) ou tesouro (10%).
- **Na tela**: o mapa é uma carta em papel com o relevo da região e uma rosa dos ventos, numa grade com um desvio pequeno e fixo em cada nó: cada linha praticamente numa altura só e as colunas em passo fixo, perto do passo entre linhas, para a diagonal e a vertical terem quase o mesmo tamanho (a mais longa até 2 vezes a mais curta, fora as ligações com o chefe). Os caminhos sempre sobem, com curva suave. A rota feita é uma pincelada vermelha, os caminhos disponíveis correm tracejados e o que já ficou para trás apaga. Cada tipo de nó é um carimbo com cor e forma próprias (luta em losango, elite estrelada, descanso e desconhecido redondos, mercador quadrado, tesouro dourado, chefe grande com o retrato). O retrato do herói marca a posição; a faixa do chefe sorteado fica no topo e a legenda, sempre visível, embaixo.

## Modo infinito

Só no **Campanha** e só no **Ninja Experiente** (implementado na v0.44.0; a História termina no Vale do Fim). O caminho do infinito é `infinite.difficulty` ([decisões](../decisoes.md), item 53). Run em ciclo 2 ou mais em outro caminho termina o ciclo em que está. A vitória conta como hoje (conquistas de vitória, desbloqueios); depois dela, a tela pergunta se o jogador quer continuar no modo infinito e oferece **Seguir para o ciclo N+1** ou Voltar ao início (a run fica salva para seguir depois).

- **Mantém**: nível, XP, talentos e níveis, técnicas e moveset, relíquias, ryō, bolsa, suportes e os elementos sorteados. As contas da run (lutas, vitórias, aliados caídos) somam.
- **Recomeça**: estágio 1, com **chefes e mapa sorteados de novo** (da seed e do ciclo), as marcas dos eventos limpas (os eventos voltam a ser novos) e a equipe cheia. A Vontade do Fogo volta ao mínimo do caminho (as de relíquia ficam), sem tirar as que sobraram.
- **Inimigos mais fortes**: HP, ataques e resistências × caminho × **1,5 ^ ciclo**, com o ciclo contando do 0 (`infinite.enemyCycleMult`; rascunho). Ciclo 2: ×1,5; ciclo 3: ×2,25; ciclo 4: ×3,4; ciclo 5: ×5,1.
- Pontos de talento que sobram com a árvore toda comprada viram ryō ([talentos.md](talentos.md#árvore-completa)).
- Com muitos ciclos as relíquias podem acabar: o tesouro fica vazio, a elite não deixa nada e o chefe não oferece escolha (o jogo segue).
- **Na tela**: chip "Ciclo N" no cabeçalho da trilha e do mapa (a dica mostra o +% dos inimigos), no Continuar e na tela final. Cair a partir do ciclo 2 não é uma derrota comum: "Fim do modo infinito", com o ciclo, o estágio e a parada alcançados.
- **Recorde** no perfil (`jornada.generic`: ciclo, estágio e se venceu o ciclo; [perfil.md](../base/perfil.md#recorde-do-modo-infinito)) e conquistas: Mais uma volta (vencer o ciclo 2), Treino sem fim (ciclo 3) e Vontade inabalável (ciclo 5).
