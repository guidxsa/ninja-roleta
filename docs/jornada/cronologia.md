# Cronologia da História do Naruto

> Fonte única da História (v0.68.0): cada parada, na ordem, com a categoria, o acontecimento do mangá, a mecânica no jogo e a recompensa. Base: as diretrizes "Jornada do Naruto" do usuário (a História é a jornada dele, não uma enciclopédia do mangá) e as decisões tomadas com ele. O roteiro de cada luta está em [roteiro.md](roteiro.md); os números das lutas, em [progressao.md](progressao.md).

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
| **Passagem** (v1.x) | Cena curta em quadros: o Naruto vê ou fica sabendo; não muda a run | Não: só "Continuar" |
| Descanso / Tesouro | Como hoje | — |

**Gatilho** é o mecanismo dentro de um combate (roteiro), não uma parada: transformação, troca de fase ou consequência.

**Regras das escolhas** (v0.70.0):
- **Toda escolha tem pelo menos 2 opções**, na História e na Campanha, com qualquer marca e mesmo sem ryō. A exceção é a **passagem**, que não é escolha: uma opção só, "Continuar", sem efeito.
- **A opção não conta a consequência**: mostra só a fala ou a ação (o ícone de carta avisa do minijogo). O que ela deu aparece depois, na faixa "O que mudou" da tela seguinte.
- **Paradas de etapas**: eventos em sequência viraram uma parada só, e as etapas abrem uma atrás da outra. Um evento logo depois de outro também abre direto, sem voltar à trilha. A run é salva a cada etapa.
- A História tem **50 paradas** (eram 54; cinco sequências foram juntadas na v0.70.0, e as passagens do funeral e do Sasuke acordando entraram como paradas próprias). Os capítulos, as passagens e os quadros extras estão em [historia.md](historia.md#capítulos).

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
| A aposta | Dominar o Rasengan | 1 | 3 |
| O Sasuke foi embora | Aceitar a missão de resgate | 0 | 2 |
| Um a um | Lee assume o confronto com Kimimaro | 1 | 2 |
| O vale | Conversa com o Sasuke antes do confronto | 0 | 1 |

Os marcos e as provisões por parada estão nos [dados da campanha](../../src/data/jornada/campaigns.ts). A liberação das técnicas essenciais segue o roteiro.

## Cronologia adaptada

Status: **já** (desde a v0.67.0) · **novo** ou **muda** (v0.68.0) · **v0.70** (mudou na revisão da História, parte 2). A numeração das linhas é a da v0.68.0; as paradas juntadas aparecem como etapas. Os números das recompensas novas são propostas, a conferir na simulação.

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
| 10 | O Haku na floresta | Narrativo | "Você tem alguém precioso?" | 2 respostas | A resposta de Naruto encerra o encontro. | Novo |
| 11 | Ataque à casa do Tazuna | Combate | Os capangas do Gatō atacam a Tsunami e o Inari | Luta comum; na abertura, a besta do Inari atordoa um capanga por 2 turnos | A luta protege a casa e libera o quadro extra do Inari. | v0.70 |
| 12 | Esconderijo do Gatō | Tesouro | | | Kit de HP. | Já |
| 13 | Casa do Tazuna | Descanso | | | Kit de chakra. | Já |
| 14 | **Ponte: Haku** | Chefe | Sharingan do Sasuke, o Sasuke cai, a Kyuubi, a máscara quebra; o Haku se sacrifica | Haku a 75% → **Sharingan do Sasuke**. A 55% → o Sasuke cai → **Kyuubi**. A 20% → o Haku sai e entram **3 mercenários do Gatō**; vence quando eles caem | Chakra da Kyuubi, Sharingan do Sasuke e marco de progressão. | Muda |
| 15 | Adeus ao Haku e ao Zabuza | Presenciado | O Zabuza mata o Gatō e cai ao lado do Haku; a neve | Jurar o seu jeito ninja, ou ajudar a enterrar os dois | A escolha encerra a despedida. | v0.70 |

Saem a "Emboscada no lago" (antigos Ninjas renegados) e os capangas como primeira luta.

### 2 · Exame chunin

| # | Parada | Categoria | Acontecimento | Mecânica | Recompensa | Status |
|---|---|---|---|---|---|---|
| 16 | Prova escrita | Narrativo | A décima questão | Minijogo da memória ou responder | As duas respostas avançam o Exame. | Já |
| 17 | Ninjas da Grama | Combate | O Orochimaru disfarçado | Luta comum, sem roteiro (a fala do disfarce saiu: não mudava a luta) | A luta avança o Exame. | v0.70 |
| 18 | Orochimaru na Floresta | Combate | O selo no Sasuke | Resistir 4 rodadas ou levar o Orochimaru a 80%; rodada 2 → a mordida atordoa o Sasuke por 2 turnos; Naruto abaixo de 50% → Kyuubi por 3 turnos | Marca do selo e marco de progressão. | v0.70 |
| 19 | Floresta da Morte (Dosu, Zaku e Kin) | Combate | O selo desperta | Sasuke abaixo de 50% → selo amaldiçoado por 4 turnos | A luta avança o Exame. | Já |
| 20 | Trio da Chuva | Combate (elite) | | Equipe 7 | A luta avança o Exame. | Já |
| 21 | Lee × Gaara | Presenciado | O Naruto vê a areia esmagar o Lee | Guardar cada movimento da areia (marca `viuGaara`), ou descer até o Lee | Observar ativa a leitura da areia contra Gaara. Visitar Lee dá um kit de HP. | v0.70 |
| 22 | Naruto × Kiba | Combate | Clones criativos | Naruto sozinho | A luta avança o Exame. | Já |
| 23 | As preliminares, etapa 1: a pomada da Hinata | Narrativo | A Hinata oferece a pomada | Agradecer ou estranhar | Agradecer rende um kit de HP. | v0.70 (etapa) |
| 24 | As preliminares, etapa 2: Hinata × Neji | Presenciado | O Naruto vê a Hinata ir ao limite | Jurar vencer o Neji (marca `promessaNeji`), ou ajudar a levar a maca | Prometer ativa a determinação contra Neji. Ajudar com a maca rende um kit de HP. | v0.70 (etapa) |
| 25 | O mês de treino, etapa 1 | Narrativo | Ebisu, ou visitar o Lee | 2 opções | Treinar rende kit de chakra. Visitar Lee oferece cura e kit de HP. | v0.70 (etapa) |
| 26 | O mês de treino, etapa 2: o eremita dos sapos | Treino | Girinos, e o Gamabunta no penhasco | Minijogo ou "pesquisa" | Kuchiyose, Chidori e marco de progressão. Acertar o minijogo rende kit de chakra. | v0.70 (etapa) |
| 27 | Pergaminho do céu | Tesouro | | | Kit de chakra. | Já |
| 28 | Naruto × Neji | Combate | O destino; a Kyuubi | Rodada 2 → as 64 palmas: bloqueio de chakra no Naruto por 2 turnos. Naruto abaixo de 40% → Kyuubi por 3 turnos; com a promessa, a determinação desde a abertura, que **continua depois que a Kyuubi acaba** | A luta avança as finais. | v0.70 |
| 29 | Invasão de Konoha | Combate | Perseguidos a caminho do Gaara | Equipe 7 | A luta avança a perseguição. | Já |
| 30 | Hospital de Konoha | Descanso | | | Kit de HP. | Já |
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
| 36 | A Tsunade | Narrativo | Ela não acredita no título de Hokage; a aposta (uma semana para dominar a técnica) | Desafiar ou apostar | Aceitar a aposta rende um kit de HP. | Muda (era o "apostar" do treino) |
| 37 | Pousada de Tanzaku | Descanso | | | Kit de HP. | Já |
| 38 | Rasengan III: bola de borracha | Treino | Combinação | Minijogo, ou virar a noite tentando | Rasengan e marco de progressão. Acertar rende kit de chakra. Virar a noite custa HP e rende kit de HP. | v0.70 |
| 39 | **Naruto × Kabuto** | Chefe | O Rasengan derruba o Kabuto; o Naruto desmaia | Finalizador: só cai com o Rasengan. Kabuto a 25% → ele se cura (15% do HP, uma vez). O primeiro Rasengan o atordoa por 2 turnos. No fim, o narrador mostra o Naruto exausto | O Rasengan encerra o confronto e a equipe se recupera. | v0.70 |
| 40 | Os três Sannin | Presenciado | Tsunade, Jiraiya e Orochimaru; as três invocações; a Tsunade vence o medo, protege o Naruto e aceita ser Hokage | Agradecer, ou pedir um treino; cena da Tsunade entregando o colar | Colar do Primeiro Hokage nas duas respostas. Pedir treino rende kit de chakra. | v0.70 |
| 40a | O Sasuke acorda | Passagem | O Sasuke acorda no hospital, curado pela Tsunade | Dois quadros, sem escolha | Nada | v1.x |

Sai a luta "Tanzaku: Orochimaru e Kabuto" com o Jiraiya e a Tsunade.

### 4 · Vale do Fim (Resgate do Sasuke)

| # | Parada | Categoria | Acontecimento | Mecânica | Recompensa | Status |
|---|---|---|---|---|---|---|
| 41 | Naruto × Sasuke (hospital) | Combate | O afastamento: Rasengan × Chidori no telhado | Resistir 5 rodadas ou levar o Sasuke a 50% | A luta avança a história. | Já |
| 42 | O Sasuke foi embora | Narrativo | A Sakura pede; o Naruto aceita a missão | Prometer ou jokenpô com o Shikamaru | Marco de progressão. Prometer rende kit de HP. Ganhar o jokenpô rende kit de chakra. | Já |
| 43 | Emboscada do Som | Combate | A equipe alcança o Quarteto | Naruto, Shikamaru e Kiba | A luta avança a perseguição. | Já |
| 44 | Domo do Jirobo | Combate (elite) | A equipe inteira presa no domo | Naruto, Chōji e Shikamaru | A luta avança o resgate. | Muda (nome) |
| 45 | O Chōji fica para trás | Presenciado | O Chōji enfrenta o Jirobo | Aceitar as pílulas, ou prometer voltar | Aceitar as pílulas rende kit de chakra. | v0.70 |
| 46 | Bolsa do Quarteto | Tesouro | | | Pílula de reanimação. | Já |
| 47 | Um a um, etapa 1: o Neji | Presenciado | O Neji enfrenta o Kidomaru | Confiar e correr, ou pegar a bolsa | Pegar a bolsa rende kit de HP. | v0.70 (etapa) |
| 48 | Um a um, etapa 2: o Shikamaru | Presenciado | O Shikamaru enfrenta a Tayuya | Seguir, ou ouvir o plano | Ouvir o plano rende kit de chakra. | v0.70 (etapa) |
| 49 | Um a um, etapa 3: o Kiba | Presenciado | O Kiba enfrenta o Sakon | Apanhar a bolsa, ou gritar para ele aguentar | Apanhar a bolsa rende kit de HP. | v0.70 (etapa) |
| 50 | Naruto × Kimimaro | Combate | O Lee chega e manda o Naruto seguir | Naruto sozinho; rodada 4, ou o Kimimaro a 50% → o Lee chega e a luta termina como vitória; o narrador conta o Gaara salvando o Lee | A chegada de Lee encerra a luta e concede o marco. | Muda |
| 51 | Acampamento | Descanso | | | Kit de chakra. | Já |
| 51a | O confronto no Vale, etapa 1: a areia protege o Lee | Passagem | O Gaara chega e segura o golpe do Kimimaro | Dois quadros, sem escolha | Nada | v1.x |
| 52 | O confronto no Vale | Narrativo | O Naruto tenta convencer o Sasuke; o Sasuke recusa | "Você é meu amigo" ou "eu te levo arrastado" | Marco final de pontos. A resposta concede determinação ou antecipa o manto de uma cauda. | Novo |
| 53 | **Vale do Fim** | Chefe | Selo nível 2 contra o manto de uma cauda; os ataques finais | Sasuke a 60% → selo nível 2; Naruto a 45% → manto de uma cauda; Sasuke a 20% → o choque e o fim | Encerramento do confronto. | Já |
| 54 | A volta a Konoha | Presenciado | O Naruto não trouxe o Sasuke, mas não desistiu | Duas falas finais: a promessa, ou ficar mais forte | Cena final da run (vitória); a fala escolhe o texto da tela de vitória | v0.70 |

Saem as elites "Kidomaru e Tayuya" e "Sakon e Ukon" como lutas do Naruto.
