# Cronologia da História do Naruto

> Roteiro atual da História: cada parada, na ordem, com a categoria, o acontecimento do mangá, a mecânica no jogo e a recompensa. Base: as diretrizes "Jornada do Naruto" do usuário (a História é a jornada dele, não uma enciclopédia do mangá) e as decisões tomadas com ele. O roteiro de cada luta está em [roteiro.md](roteiro.md); os números das lutas, em [progressao.md](progressao.md).

**Critério**: entra o que o Naruto vive, presencia, descobre ou o que afeta as relações e a evolução dele. Luta de outros personagens que ele não protagoniza vira cena presenciada, não combate.

**Progressão e recursos.** Os marcos abaixo concentram os níveis e pontos de talento da História. As escolhas de cena podem mudar a preparação para uma luta ou render provisões. Os combates restauram HP e chakra ao concluir a parada. Descansos e tesouros abastecem a bolsa conforme o roteiro.

## Categorias da run

| Categoria | No jogo | Escolha |
|---|---|---|
| **Combate** | Luta comum, elite ou de história, com roteiro quando há gatilho | — |
| **Chefe** | Fecha o arco; costuma ter fases | — |
| **Presenciado** | Cena de uma luta ou acontecimento que o Naruto acompanha; ele escolhe como reage (2 reações de valor parecido) | Sim |
| **Narrativo** | Diálogo, descoberta, promessa; 2 reações do Naruto, cada uma com efeito | Sim |
| **Treino** | Aprender ou evoluir técnica; pode conceder marco | Sim: o minijogo (prêmio maior se acertar) ou a insistência (prêmio certo, com custo de HP) |
| **Passagem** (v1.x) | Cena curta em quadros que pode entregar uma provisão fixa | Não: só "Continuar" |
| Descanso / Tesouro | Como hoje | — |

**Gatilho** é o mecanismo dentro de um combate (roteiro), não uma parada: transformação, troca de fase ou consequência.

**Regras das escolhas** (v0.70.0):
- **Toda escolha tem pelo menos 2 opções**, na História e na Campanha, com qualquer marca e mesmo sem ryō. A exceção é a **passagem**, que não é escolha: uma opção de avanço. Algumas passagens entregam provisões fixas.
- **A opção não conta a consequência**: mostra só a fala ou a ação (o ícone de carta avisa do minijogo). O que ela deu aparece depois, na faixa "O que mudou" da tela seguinte.
- **Paradas de etapas**: eventos em sequência viraram uma parada só, e as etapas abrem uma atrás da outra. Um evento logo depois de outro também abre direto, sem voltar à trilha. A run é salva a cada etapa.
- A História tem **47 paradas**. O Esconderijo do Gatō, a luta separada dos Ninjas da Grama e o descanso no hospital durante a invasão foram incorporados a paradas vizinhas. Os capítulos, as passagens e os quadros extras estão em [historia.md](historia.md#capítulos).

## Marcos de progressão

| Capítulo | Parada premiada | Níveis | Pontos de talento |
|---|---|---:|---:|
| A bandana | Mizuki e teste do sino | 2 | 6 |
| Na estrada das Ondas | Subir na árvore | 1 | 3 |
| A ponte | Haku | 1 | 3 |
| A floresta | Sobreviver ao Orochimaru | 1 | 3 |
| As preliminares | Mês de treino | 1 | 4 |
| O dia da invasão | Gaara | 1 | 3 |
| Na estrada com o Jiraiya | Rotação e força | 0 | 2 |
| A aposta | Concluir o treino de concentração antes de Kabuto | 1 | 3 |
| O Sasuke foi embora | Aceitar a missão de resgate | 0 | 2 |
| Um a um | Lee assume o confronto com Kimimaro | 1 | 2 |
| O vale | Conversa com o Sasuke antes do confronto | 0 | 1 |

Os marcos e as provisões por parada estão nos [dados da campanha](../../src/data/jornada/campaigns.ts). Naruto completa o Rasengan em combate e aprende a técnica ao vencer Kabuto.

## Cronologia adaptada

Status: **já** (desde a v0.67.0) · **novo** ou **muda** (v0.68.0) · **v0.70** (mudou na revisão da História, parte 2). A numeração conserva as referências da v0.68.0. As linhas aparecem na ordem jogável. Revisão indica uma mudança deste lote.

### 1 · Academia e País das Ondas

| # | Parada | Categoria | Acontecimento | Mecânica | Recompensa | Status |
|---|---|---|---|---|---|---|
| 1 | Pergaminho dos Selos | Treino | O Naruto rouba o pergaminho e aprende a técnica de clones | Decorar os selos (minijogo) ou repetir até cair | Kage Bunshin em ambas as escolhas. Insistir desgasta a equipe e dá um kit de chakra. | v0.70 |
| 2 | Naruto × Mizuki | Combate | O Mizuki revela a Kyuubi; o Iruka se joga na frente da Fūma Shuriken | Naruto e Iruka (ferido). Mizuki a 60% → o Iruka cai protegendo o Naruto → Mil Clones (forma de 3 turnos, +10% nos status) | Mil Clones e marco de progressão. | v0.70 |
| 3 | Formatura | Narrativo | A bandana do Iruka e o Ichiraku | Ramen ou treinar; cena do Iruka entregando a bandana | Bandana do Iruka nas duas escolhas. Kit de HP no Ichiraku ou kit de chakra ao treinar. | v0.70 (cena) |
| 4 | O Time 7 | Narrativo | O Naruto conhece o Kakashi, o Sasuke e a Sakura; quer ser reconhecido | "Vou ser Hokage!" ou "Sasuke, eu vou te superar!" (minijogo **Pegar o sino**, v0.91.0) | O desafio do sino pode render um kit de chakra. | v0.91 |
| 5 | Teste do sino | Combate especial | Ninguém pega o sino; a lição do trabalho em equipe | **Derrota inevitável, em campo**: Kakashi a 75% → derruba a Sakura; a 50% → o Sasuke; a 25% (ou na rodada 5) → o Naruto, e a luta acaba. A tela diz **"Lição"**, não "Derrota"; não gasta Vontade, e a equipe se recupera por completo | Raiz de Laços, marco de progressão e recuperação total. | v0.70 |
| 6 | Irmãos Demônio | Combate (elite) | Emboscada na estrada | Equipe 7 | A luta avança a escolta. | Já (vira a 1ª luta) |
| 7 | O construtor Tazuna | Narrativo | O Tazuna confessa | Escolher como responder à confissão. | Proteger Tazuna rende um kit de HP. Perguntar sobre o perigo abre a outra resposta. | Já |
| 8 | Zabuza | Combate (elite) | O Kakashi preso e solto; o Dragão copiado | Abertura: a névoa (+20% de esquiva do Zabuza por 2 turnos). Zabuza a 60% → a Sakura protege o Tazuna e o Kakashi entra | A luta avança a escolta. | v0.70 |
| 9 | Subir na árvore | Treino | Chakra nos pés | Minijogo **Andar sobre a água** (pele de árvore; antes, selos) ou descansar | Marco de controle de chakra. Kit de chakra ao vencer o minijogo ou kit de HP ao descansar. | Já |
| 10 | O Haku na floresta | Narrativo | Haku colhe ervas, deixa material para ferimentos e pergunta quem Naruto quer proteger | Duas respostas | Kit de HP nas duas respostas, antes obtido no esconderijo de Gatō. | Revisão |
| 11 | Ataque à casa do Tazuna | Combate | Os capangas do Gatō atacam a Tsunami e o Inari | Luta comum; na abertura, a besta do Inari atordoa um capanga por 2 turnos | A luta protege a casa e libera o quadro extra do Inari. | v0.70 |
| 13 | Casa do Tazuna | Descanso | | | Kit de chakra. | Já |
| 14 | **Ponte: Haku** | Chefe | Sharingan, queda do Sasuke, Kyuubi e o sacrifício de Haku | Haku a 75% → Sharingan. A 55% → Sasuke cai e Naruto ativa a Kyuubi. Se Sasuke cair mais cedo, o Sharingan aparece antes da reação do Naruto. A 20% → Haku protege Zabuza e a luta termina | Raiz da Kyuubi, Sharingan do Sasuke e marco de progressão. | Revisão |
| 15 | Adeus ao Haku e ao Zabuza | Presenciado | Zabuza derruba Gatō. Inari chega com os moradores e os clones de Naruto e Kakashi dispersam os homens restantes. Zabuza morre junto de Haku | Jurar seu jeito ninja ou ajudar a enterrar os dois | A escolha encerra a despedida. | Revisão |

Saem a "Emboscada no lago" (antigos Ninjas renegados) e os capangas como primeira luta.

### 2 · Exame chunin

| # | Parada | Categoria | Acontecimento | Mecânica | Recompensa | Status |
|---|---|---|---|---|---|---|
| 16 | Prova escrita | Narrativo | A décima questão | Minijogo da memória ou responder | As duas respostas avançam o Exame. | Já |
| 18 | Orochimaru na Floresta | Combate | Orochimaru revela o disfarce de ninja da Grama e marca Sasuke | Resistir 4 rodadas ou levar Orochimaru a 80%. Na rodada 2, a mordida atordoa Sasuke por 2 turnos. Naruto a 50% → Kyuubi por 3 turnos | Marca do selo e marco de progressão. | Revisão |
| 19 | Floresta da Morte (Dosu, Zaku e Kin) | Combate | O selo desperta | Sasuke abaixo de 50% → selo amaldiçoado por 4 turnos | A luta avança o Exame. | Já |
| 20 | Trio da Chuva | Combate (elite) | | Equipe 7 | A luta avança o Exame. | Já |
| 22 | Naruto × Kiba | Combate | Clones criativos | Naruto sozinho | A luta avança o Exame. | Já |
| 23 | As preliminares, etapa 1: a pomada da Hinata | Narrativo | A Hinata oferece a pomada | Agradecer ou estranhar | Agradecer rende um kit de HP. | v0.70 (etapa) |
| 24 | As preliminares, etapa 2: Hinata × Neji | Presenciado | O Naruto vê a Hinata ir ao limite | Jurar vencer o Neji (marca `promessaNeji`), ou ajudar a levar a maca | Prometer ativa a determinação contra Neji. Ajudar com a maca rende um kit de HP. | v0.70 (etapa) |
| 21 | Lee × Gaara | Presenciado | O Naruto vê a areia esmagar o Lee | Guardar cada movimento da areia (marca `viuGaara`), ou descer até o Lee | Observar ativa a leitura da areia contra Gaara. Visitar Lee dá um kit de HP. | v0.70 |
| 25 | O mês de treino, etapa 1 | Narrativo | Ebisu, ou visitar o Lee | 2 opções | Treinar rende kit de chakra. Visitar Lee oferece cura e kit de HP. | v0.70 (etapa) |
| 26 | O mês de treino, etapa 2: o eremita dos sapos | Treino | Girinos, e o Gamabunta no penhasco | Minijogo ou "pesquisa" | Kuchiyose, Chidori e marco de progressão. Acertar o minijogo rende kit de chakra. | v0.70 (etapa) |
| 27 | Pergaminho do céu | Tesouro | | | Kit de chakra. | Já |
| 28 | Naruto × Neji | Combate | O destino; a Kyuubi | Rodada 2 → as 64 palmas: bloqueio de chakra no Naruto por 2 turnos. Naruto abaixo de 40% → Kyuubi por 3 turnos; com a promessa, a determinação desde a abertura, que **continua depois que a Kyuubi acaba** | A luta avança as finais. | v0.70 |
| 29 | Invasão de Konoha | Combate | Perseguidos a caminho de Gaara | Equipe 7. A perseguição segue direto para Gaara | Kit de HP ao vencer. | Revisão |
| 31 | **Naruto × Gaara** | Chefe | Shukaku, Gamabunta, a Kyuubi, a raposa, a cabeçada, os laços | **3 fases**: Gaara → a 40%, Shukaku, entra o Gamabunta e o Naruto liga a Kyuubi → Shukaku a 50%: o **Gamabunta vira raposa de nove caudas** (retrato e Presas da raposa), atordoa o Shukaku por 2 turnos e o Naruto ganha a **Cabeçada** → o jogador usa a Cabeçada: o Gamabunta vai embora e volta o **Gaara exausto** (sem a cabeçada, a 15% a cena acontece sozinha) → quando ele cai, a fala sobre a solidão | Marco de progressão e fechamento da invasão. | v0.70 |
| 31a | O funeral do Terceiro | Passagem | A vila se despede do Terceiro Hokage, debaixo de chuva | Três quadros, sem escolha | Nada | v1.x |

Sai a elite "Espião do Som (Kabuto)".

### 3 · Os Sannin

| # | Parada | Categoria | Acontecimento | Mecânica | Recompensa | Status |
|---|---|---|---|---|---|---|
| 32 | Na estrada com o Jiraiya, etapa 1 | Narrativo | A busca pela Tsunade começa | 2 falas | Pedir para treinar rende kit de chakra. | v0.70 (etapa) |
| 33 | Na estrada com o Jiraiya, etapa 2: Itachi e Kisame | Narrativo | Eles vêm atrás do Naruto | Ir com o Sasuke (minijogo **O clone verdadeiro**, v0.91.0) ou segurar a porta | Acertar o minijogo rende kit de chakra. Ficar na porta rende kit de HP. | v0.70 (etapa) |
| 34 | Treino do Rasengan, etapa 1: balão de água | Treino | Rotação | Minijogo **Andar sobre a água** (pele de balão d'água, v0.91.0), ou treinar até a mão arder | Acertar rende kit de chakra. Insistir custa HP. | v0.70 (etapa) |
| 35 | Treino do Rasengan, etapa 2: bola de borracha | Treino | Força | Minijogo **Kunai no alvo** (pele de força, v0.91.0), ou apertar até não sentir os dedos | Acertar rende kit de HP. Insistir custa HP. Ambas concluem o marco de rotação e força. | v0.70 (etapa) |
| 36 | A Tsunade | Narrativo | O colar lembra Dan e Nawaki. Orochimaru oferece trazê-los de volta. Tsunade aposta que Naruto não termina o Rasengan em uma semana | Desafiar ou apostar | Aceitar a aposta rende kit de HP. | Revisão |
| 37 | Pousada de Tanzaku | Descanso | | | Kit de HP. | Já |
| 38 | Rasengan III: conter a rotação | Treino | Manter o chakra girando dentro de um balão de ar sem estourá-lo | Sequência de selos ou virar a noite tentando | Marco de nível e talentos. Acertar rende kit de chakra. Virar a noite custa HP e rende kit de HP. | Revisão |
| 39 | **Naruto × Kabuto** | Chefe | Um clone ajuda Naruto a completar o Rasengan | A técnica fica disponível nesta batalha e é o finalizador. Kabuto a 25% → cura de 15% do HP máximo, uma vez. O primeiro Rasengan atordoa por 2 turnos se Kabuto sobreviver | Naruto aprende o Rasengan. A equipe se recupera. | Revisão |
| 40 | Os três Sannin | Presenciado | Tsunade salva Naruto ferido, protege-o de Orochimaru e decide voltar como Hokage | Agradecer ou pedir um treino, depois receber o colar | Colar do Primeiro Hokage nas duas respostas. Pedir treino rende kit de chakra. | Revisão |
| 40a | O Sasuke acorda | Passagem | O Sasuke acorda no hospital, curado pela Tsunade | Dois quadros, sem escolha | Nada | v1.x |

Sai a luta "Tanzaku: Orochimaru e Kabuto" com o Jiraiya e a Tsunade.

### 4 · Vale do Fim (Resgate do Sasuke)

| # | Parada | Categoria | Acontecimento | Mecânica | Recompensa | Status |
|---|---|---|---|---|---|---|
| 41 | Naruto × Sasuke (hospital) | Combate | O afastamento: Rasengan × Chidori no telhado | Resistir 5 rodadas ou levar o Sasuke a 50% | A luta avança a história. | Já |
| 42 | O Sasuke foi embora | Passagem | Kakashi desvia os golpes no telhado. Sasuke vê o dano do Rasengan, deixa a vila e Sakura pede que Naruto o traga de volta | Shikamaru prepara o resgate, e Naruto faz a promessa | Marco de progressão e kit de HP. | Revisão |
| 43 | Emboscada do Som | Combate | A equipe alcança o Quarteto | Naruto, Shikamaru e Kiba | A luta avança a perseguição. | Já |
| 44 | Domo do Jirobo | Combate (elite) | A equipe inteira presa no domo | Naruto, Chōji e Shikamaru. [Limite da Muralha de Terra](roteiro.md#ajustes-por-encontro-na-história) | A luta avança o resgate. | Muda (nome) |
| 45 | O Chōji fica para trás | Passagem | Chōji entrega as provisões e fica para enfrentar Jirobo com as pílulas do clã | Continuar | Kit de chakra. | Revisão |
| 46 | Bolsa do Quarteto | Tesouro | | | Pílula de reanimação. | Já |
| 47 | Um a um, etapa 1: o Neji | Passagem | Neji entrega a bolsa e enfrenta Kidomaru | Continuar | Kit de HP. | Revisão |
| 48 | Um a um, etapa 2: o Shikamaru | Passagem | Shikamaru entrega um kit e enfrenta Tayuya | Continuar | Kit de chakra. | Revisão |
| 49 | Um a um, etapa 3: o Kiba | Passagem | Kiba e Akamaru caem com Sakon e Ukon, e Naruto recolhe a bolsa | Continuar | Kit de HP. | Revisão |
| 50 | Naruto × Kimimaro | Combate | O Lee chega e manda o Naruto seguir | Naruto sozinho; rodada 4, ou o Kimimaro a 50% → o Lee chega e a luta termina como vitória; o narrador conta o Gaara salvando o Lee | A chegada de Lee encerra a luta e concede o marco. | Muda |
| 51 | Acampamento | Descanso | | | Kit de chakra. | Já |
| 51a | O confronto no Vale, etapa 1: a areia protege o Lee | Passagem | O Gaara chega e segura o golpe do Kimimaro | Dois quadros, sem escolha | Nada | v1.x |
| 52 | O confronto no Vale | Narrativo | O Naruto tenta convencer o Sasuke; o Sasuke recusa | "Você é meu amigo" ou "eu te levo arrastado" | Marco final de pontos. A resposta concede determinação ou antecipa o manto de uma cauda. | Novo |
| 53 | **Vale do Fim** | Chefe | O selo nível 2 enfrenta o manto de uma cauda. Sasuke vence o duelo, poupa Naruto e parte | Sasuke a 60% → selo nível 2. Naruto a 45% ou 60% pela escolha anterior → manto. Sasuke a 20% → choque final | A luta conta como concluída e a história segue para o retorno a Konoha. | Revisão |
| 54 | A volta a Konoha | Presenciado | O Naruto não trouxe o Sasuke, mas não desistiu | Duas falas finais: a promessa, ou ficar mais forte | Cena final da run (vitória); a fala escolhe o texto da tela de vitória | v0.70 |

Saem as elites "Kidomaru e Tayuya" e "Sakon e Ukon" como lutas do Naruto.
