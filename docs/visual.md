# Direção visual

O jogo deve parecer parte do universo de Naruto, e não um site com tema de Naruto. O critério de qualidade: **quem conhece a obra, ao abrir o jogo, sente que está navegando pelo mundo shinobi?** O visual nunca muda regra, fórmula ou balanceamento.

Este arquivo é a **Base**: o que vale para todas as telas. A identidade é **chumbo, dourado e vermelho** (decisão do usuário, 01/12/2026, revista a partir do piloto do Arcade em 02/12/2026; [decisoes.md](decisoes.md), item 56). Cada parte do jogo tem identidade própria e um **contrato de superfície** em [`docs/visual/`](visual/), que diz como aquela parte deve ser. As regras técnicas de estilo (tokens, ícones, chanfro) estão no `AGENTS.md`, seção Interface. Quando uma regra aparece nos dois lugares, vale a do contrato da superfície, que é a mais específica. A Base só fica acima quando o assunto é acessibilidade.

## Glossário

| Termo | O que é | No código |
|---|---|---|
| **Arcade** | Modo rápido: origem sorteada na roleta, ciclo de seis lutas, infinito no Ninja Experiente | `roleta` (`prototype/roleta/`, `.rlobby`, `.rmap`, `.rb-desk`) |
| **História** | Modo narrativo: a campanha do Naruto em quatro arcos, com cenas e equipe | `story`, run `canon` |
| **Campanha** | Modo de builds: classe e elemento, mapa ramificado, três estágios, infinito no Ninja Experiente | `path`, run `generic`; parte dos textos do jogo ainda diz "Caminho Ninja" |
| **História e Campanha** | Dividem o combate de equipe, a trilha, a loja, as relíquias, as árvores de talento e o save por modo | `jornada` (`prototype/jornada/`, `src/core/jornada/`) |
| **Caminhos** | **Aventureiro** (casual) e **Ninja Experiente** (competitivo, com o infinito). Substituem os níveis de dificuldade | `Difficulty` |
| **Portão** | A tela inicial | `gateScreen`, `.gate.ghome` |
| **Tela de modo** | A entrada de cada modo: painel com o letreiro e os cards | `.gate.jhub` (`.rlobby`, `.jstory`, `.jcamp`) |
| **Run** | Uma partida, do começo ao fim | — |
| **Tema** | Um só, Sumi (grafite) | tokens em `prototype/styles/tokens.css` |

## Contratos de superfície

| Contrato | Cobre | Cenários do UI Lab |
|---|---|---|
| [Menus](visual/menus.md) | Portão, telas de modo, Registro, janelas de perfil e avatar, navegação, voltar e Esc | `gate.*`, `roleta.lobby*`, `jornada.story.pick*`, `jornada.story.dialog*`, `jornada.path.setup*`, `jornada.path.menu*`, `jornada.path.random`, `meta.registry.*` |
| [Run do Arcade](visual/run-arcade.md) | Origem, mapa do ciclo, evento, recompensa, nível e fim | `roleta.origin`, `roleta.map`, `roleta.event.*`, `roleta.chest`, `roleta.relic`, `roleta.levelup`, `roleta.upgrade`, `roleta.notice`, `roleta.end` |
| [Run da História](visual/run-historia.md) | Trilha dos arcos, cena narrativa, quem aparece em cena, paradas | `jornada.trail`, `jornada.event`, `jornada.rest`, `jornada.treasure`, `jornada.story-relic*`, `jornada.end` |
| [Run da Campanha](visual/run-campanha.md) | Mapa, trilha, loja, relíquia do chefe, revelação da classe | `jornada.map`, `jornada.shop`, `jornada.boss-choice`, `jornada.relic-reveal`, `jornada.path.reveal*` |
| [Combate](visual/combate.md) | A luta do Arcade e o combate de equipe | `roleta.battle`, `jornada.battle`, `arcade-*`, `ondas-*`, `exame-boss`, `sannin-boss`, `resgate-boss`, `campanha-elite` |
| [Roleta](visual/componentes/roleta.md) | A roda e a legenda, em todas as telas de sorteio | `roleta.origin`, `roleta.event.*` |
| [Árvore de talentos](visual/componentes/arvore-talentos.md) | A carta da árvore, os ramos e os selos | `jornada.talents` |
| [Moveset e cartão de técnica](visual/componentes/moveset.md) | Vagas do moveset, cartão de técnica e botão de luta | `jornada.moveset`, `meta.sheet.*` |
| [Livro Bingo](visual/componentes/livro-bingo.md) | A seção do Registro e a ficha de cartaz | `meta.registry.bingo` |
| [Minigames](visual/componentes/minigames.md) | Os desafios dentro das cenas | `jornada.minigame.*` |

O contrato de cada tarefa diz qual destes contratos ela segue, no campo `superficie:` ([modelo](processo/tarefa-modelo.md)). Cada contrato abre com a finalidade e o modo da superfície (no vocabulário do Impeccable), a identidade, o que herda da Base e o que pode quebrar, as telas e os cenários, as peças que são contrato com o código e o que está em aberto.

## Princípios

- **O mundo reconhecível mesmo sem personagens**: vilas, clãs, selos, pergaminhos, mapas, kanji e caligrafia.
- **Placas, selos e objetos do universo no lugar de componentes genéricos**: placas de chumbo com filete dourado e recorte, carimbos, selos, kanji e as cartas e fichas que existem no mundo, em vez de cards arredondados, gradientes modernos e sombras difusas.
- **Coerência**: cada tela usa poucas referências, ligadas ao que acontece nela, e não uma coleção de referências soltas.
- **Função primeiro**: legibilidade, toque e layout de celular não cedem à ambientação. Teclado, leitor de tela e menos movimento também ([plataforma.md](base/plataforma.md#acessibilidade)).
- **Celular e desktop são pares**: a mesma lógica, cada um com a sua composição ([Celular e desktop](#celular-e-desktop)).

## Identidade por modo

Os três modos dividem a mesma paleta. O que distingue cada um é a **forma** (decisão do usuário, 02/12/2026), e a cor própria fica só na arte (painel, arco, estágio).

| | Arcade | História | Campanha |
|---|---|---|---|
| Sensação | Sorte, expectativa, recompensa, ritmo curto | Viver a história, equipe, momentos marcantes | Estratégia, rota, build |
| Peça central | A roda, sozinha no centro | A cena narrativa e a trilha dos arcos | A carta do mapa |
| **Forma do modo** | **Anel**: o círculo da roda e das estações do ciclo | **Requadro de mangá**: o quadro com o canto de baixo em diagonal | **Losango de carta**: o nó e o selo da carta do mapa |
| Token | `--forma-arcade` | `--forma-historia` | `--forma-campanha` |
| Cor na arte | Ameixa e violeta | As cores da arte de cada arco | Verde e linhas de trilha |
| Painel da tela de modo | `arcade` | `jornada` | `caminho-ninja` |

A forma do modo aparece no que identifica o momento: o selo do tipo de parada, o nó ou a estação do progresso, o recorte do card principal e o anel de foco dessas peças. Botões, chips e painéis de ferramenta usam os recortes comuns ([Materiais](#materiais)), iguais nos três modos.

## Cores

O tema é um só, Sumi. A interface é **chumbo** (do `#121417` da arena ao `#282a2e` da placa), o **dourado** marca filete, conquista e destaque, e o **vermelho** marca ação e perigo. O fundo geral segue no grafite `#1a1918` a `#24221f`. O nome e a folha de Konoha, em traço claro sobre azulejo vermelho, identificam o jogo e o PWA.

- `--primary` (ação e navegação) existe separado de `--accent` (perigo, chefe, carimbo), mas hoje aponta para o mesmo vermelho.
- **Peças com cor fixa**, por serem arte ou objetos do mundo: a carta do mapa, a árvore pintada, os cenários, as capas dos modos e os símbolos de perigo.

## Materiais

**Se não é objeto, é chumbo.** Toda a interface é chumbo, inclusive o que conta história (evento, fala, lição, vitória, relíquia, fim de run). A noite é o palco das artes. O papel só aparece quando a peça é **um objeto que existe no mundo** (decisão do usuário, 02/12/2026).

| Material | O que é | Onde |
|---|---|---|
| **Chumbo** (placa escura chanfrada, filete dourado) | A interface inteira: ferramenta, navegação, história, decisão e recompensa | HUD, barra de run, barra lateral, cards, cena narrativa, opções, resultados, relíquias, loja, trilha, fim de run, dicas, janelas |
| **Noite** (fundo de tinta, cenário em nanquim ou pintura) | O palco onde as coisas acontecem | Combate, o portal do mapa do Arcade, o quadro das cenas, os painéis das telas de modo |
| **Papel** (só como objeto do mundo) | Uma coisa que um ninja seguraria | A carta do mapa da Campanha, a árvore de talentos pintada, o Livro Bingo e a ficha de cartaz |

**O chumbo tem três níveis**, em tokens de `prototype/styles/shinobi/base.css`:

| Token | Nível | Uso |
|---|---|---|
| `--chumbo-fundo` | Arena | O fundo da tela convertida, atrás de tudo |
| `--chumbo-painel` | Painel | Cards, fichas, janelas e a cena |
| `--chumbo-placa` | Placa | O que está em cima de um painel: chip, estação, slot, botão secundário |
| `--filete` | Filete dourado | A borda de toda placa; vira `--gold-2` no destaque e vermelho no foco e no perigo |

**Recortes comuns** (`--recorte-chanfro`, `--recorte-placa` com os quatro cantos cortados, `--recorte-aba` com a aba no canto de cima), sempre em `::before` e `::after` ([AGENTS.md](../AGENTS.md#interface-design-system-shinobi)). A forma muda com o tipo da peça: a ficha do vilão é placa, o chip de técnica é aba, o resultado é chanfro; a peça que identifica o modo leva a [forma do modo](#identidade-por-modo).

**Transição neste lote.** As superfícies que ainda usam papel como interface mudam uma por tarefa: o resto do Arcade, os Menus, a História, a Campanha e os componentes. Até a vez de cada uma, o contrato dela em [`docs/visual/`](visual/) descreve a tela como está, com a marca "a converter". Tela nova já nasce em chumbo. O combate fica de fora até a reformulação da luta.

## Tipografia e ornamentos

- **Pincel** (`--font-display`): letreiros grandes (o nome do jogo, "Modo Arcade" nos painéis), o título dos picos e o título dos cards de modo.
- **HUD** (`--font-hud`): números, rótulos, nomes em placa e o título dos cards de chumbo.
- **Corpo** (`--font-body`) para leitura e **kanji** (`--font-kanji`) nos selos e carimbos, só do recorte (`prototype/fonts/LEIAME.md`).
- **Manuscrita** (`--font-hand`, Kalam): só dentro dos objetos de papel (a carta do mapa, a árvore, o Livro Bingo) e na citação do rodapé.
- **Selo e carimbo**: o quadrado laqueado com o kanji do momento é o ornamento principal. Fica dentro da própria peça.
- **Pergaminho de borda rasgada** (`.parchment`), **nuvens em espiral** (`cloud()` em `prototype/art.ts`) e **faixa de pergaminho** (`.scroll-banner`, em `prototype/styles/ornaments.css`): saem da interface. O pergaminho fica só nos objetos de papel; as nuvens, só como arte.

## Fundamentos

Em `prototype/styles/tokens.css` e `a11y.css`.

- **Escala tipográfica** em tokens, de `--fs-xs` (12px) a `--fs-6xl` (32px). **Nada de texto abaixo de 12px.** Display e kanji seguem os próprios `clamp`. Tamanho novo entra na escala, não em px solto.
- **Escala de espaço**: de `--sp-1` (4px) a `--sp-6` (32px), em todo espaço novo.
- **Paleta Shinobi** (`--sh-<família>-<n>` no `:root` de `prototype/styles/shinobi/base.css`). As famílias são papel, ouro, terra, tinta, laca, folha, noite, uva e sumi, numeradas da mais clara para a mais escura. Os tokens de papel (`--sh-papel-*`) ficam para os objetos de papel. Os tokens de material (`--chumbo-*`, `--filete`), os recortes (`--recorte-*`) e as formas dos modos (`--forma-*`) apontam para a paleta e são o que as telas usam. Nas folhas `shinobi/`, cor de componente só por token, e transparência por `color-mix(... N%, transparent)`. Cor nova entra na paleta; as exceções são as máscaras, onde o preto é só alfa. `tests/shinobi-tokens.test.ts` confere.
- **Contraste** (WCAG AA, 4,5:1 para texto): `--accent-text` é o vermelho para texto e ícone sobre superfície (o fundo vermelho segue com `--accent`).
- **Foco**: todo controle tem anel visível. Peças chanfradas ou com formato próprio (selos da árvore, cards de lutador, nós do mapa, barras de navegação) têm anel próprio, por dentro.
- **Alvos de toque**: a área que responde tem 44px mesmo quando o desenho é menor (recolher painel, nó do mapa, relíquias na luta, pontos do carrossel). Botões pequenos e de fechar sobem para 44px em tela de toque.

## Acabamento

- **Sombras**: sem brilho difuso. Estado ativo (árvore, mapa, pontos de talento, seleção) se marca com filete dourado ou vermelho e sombra dura, a linguagem da placa e do carimbo. Os únicos brilhos são os de dano e de entrada de forma, que duram uma batida.
- **Arte limpa**: nenhuma sombra no centro de uma ilustração para dar leitura a um texto. O texto sobre arte vai numa placa de chumbo ou numa faixa escura no pé, atrás dos controles.

## Cartões e peças comuns das runs

Em `prototype/jornada/cards.ts` e `styles/jornada-cards.css`.

- **Cartão de técnica**: um desenho só para o moveset e a ficha ([Moveset](visual/componentes/moveset.md)).
- **Cartão de relíquia**: um só (`relicCard`, com os tamanhos `reveal`, `pop` e `stack`), sempre em chumbo. Na revelação e na recompensa, o medalhão de chumbo e ouro do piloto do Arcade, com a raridade no aro.
- **Loja**: um container só, de chumbo, em tela cheia no celular e num painel ao lado da trilha no PC. O preço de cada item vai num chip, e o botão diz só "Comprar" (ou "Já tem" e "Esgotado" quando não dá).
- **Fim da run como relatório de missão**, em chumbo, na mesma [cena da narrativa](visual/run-historia.md#cena-narrativa): os números (lutas vencidas, nível, melhor golpe), a equipe (quem caiu fica cinza), as relíquias e os talentos finais. Na História, o **caminho percorrido** tem um selo por parada, de cerca de 26 px no desktop. O nome de cada parada aparece na dica e é lido pelo leitor de tela. A derrota fica em vermelho e o que faltou fica tracejado. O retrato do herói encosta no relatório, e as ações ficam presas no rodapé da tela nas composições verticais.
- **Trilha**: tudo em chumbo; a próxima parada se destaca pelo filete vermelho e pela forma do modo.
- **Barra de run**: a do piloto do Arcade (retrato, vida e chakra, selos de passiva, relíquias e bolsa, e a Ficha) é o modelo para a barra da História e da Campanha.
- **Painéis minimizáveis** (widescreen): botão no canto, e a escolha fica salva no navegador. Na trilha e no mapa: relíquias e bolsa, loja, próxima parada, caminhos abertos, sua run e dica. Na luta: ordem da rodada e as fichas. O registro da luta recolhe sozinho; as ações nunca recolhem.
- **Telas simples** (sorteio, nome, descanso, baú, fim): uma coluna central de leitura no desktop.

## Movimento

O movimento responde a um gesto ou explica uma troca de estado. Nada se mexe só por enfeite (`prototype/styles/jornada-motion.css`, `prototype/jornada/motion.ts`).

- **O carimbo é o momento de autoria.** Ao escolher numa cena, a opção leva o hanko 道 ("o caminho") e as outras esmaecem, antes de a tela seguir. O carimbo vale sobre o chumbo como valia sobre o papel.
- **Pincelada** entre um evento e o seguinte, quando abrem em sequência: a tela entra da esquerda para a direita, como tinta.
- **Faixa "O que mudou"**: placa de chumbo com filete dourado no alto da tela seguinte, com os ganhos entrando um a um (no máximo meio segundo no total).
- **Troca de relíquia**: a antiga se desfaz em tinta e a nova se revela no mesmo lugar.
- **Cena viva**: a única exceção ao "nada se mexe só por enfeite", e só no modo **Animado** (botão da barra, desligado por padrão). Nos painéis grandes (Portão, painéis das telas de modo, pôsteres das perspectivas, arte do arco na trilha), a arte respira devagar em volta do foco, uma névoa atravessa, caem folhas de dia e piscam vaga-lumes à noite. O pôster bloqueado não se mexe. Cards, faixa de arcos e miniaturas ficam parados. A camada é `sceneFx()` (`prototype/art.ts`), com o CSS `.scene-fx` em `prototype/styles/art.css` e durações em `--dur-breath`, `--dur-drift`, `--dur-fall` e `--dur-glow`. No modo Leve, no Instantâneo ou com `prefers-reduced-motion`, tudo fica parado.
- **Regras**: durações pelos tokens (`--dur-*`), para o modo instantâneo encurtar tudo. O conteúdo já nasce visível: sem animação, nada some. Com `prefers-reduced-motion`, saem o deslocamento e a pincelada e ficam a cor e a opacidade. Os pulsos de chamada tocam algumas vezes e param, e o número de dano aparece parado em vez de sumir.
- Os movimentos próprios de cada superfície (formas na luta, árvore de talentos, roleta) estão nos contratos delas.

## Vagas de ilustração

O jogador pode pôr ilustrações em `public/img/cenas/` ([instruções](../public/img/LEIAME.md)). Sem a imagem, vale o desenho próprio. Algumas vagas ainda têm **imagens provisórias** (`.svg` com o nome do arquivo escrito): troque por uma imagem com o mesmo nome e apague o `.svg`.

Cada vaga aceita também um **vídeo curto em loop** (`.webm` ou `.mp4`, sem som) com o mesmo nome. O botão **Animado** da barra superior troca entre o modo **Leve** (imagem parada, o padrão) e o animado (vídeo nas vagas que têm e a cena viva dos painéis grandes). Com `prefers-reduced-motion`, fica sempre a imagem. As artes usadas em painel grande ficam em cerca de 2x o tamanho exibido, em `.webp`.

**A arte se ajusta ao espaço** (decidido com o usuário: "preencher com foco"). Uma regra só para toda ilustração, a moldura `.art-frame` (`prototype/styles/art.css`):
- o layout dá a célula e a arte a **preenche**, cortando as sobras em volta do **foco** (onde estão os rostos);
- a **forma** de cada imagem é lida no build (`scripts/image-size.ts`) e já vem no HTML em `--ratio`, então nada pula ao carregar; vídeo mede ao carregar;
- onde a célula pode escolher a forma, ela usa a proporção da arte dentro de uma faixa (`aspect-ratio: clamp(mín, var(--ratio), máx)`);
- quando o corte passaria do limite, o card **troca de arranjo** pela largura dele, não pela tela.

Para as molduras `.art-frame`, um mapa único (`SCENE_ART` em `prototype/art.ts`) liga a **chave** da arte ao arquivo e ao foco (em % da imagem; sem entrada, o centro um pouco acima e a chave é o nome do arquivo). Os [cards de caminho dos Menus](visual/menus.md#fundos-dos-cards-de-caminho) mantêm o enquadramento no CSS porque as ilustrações entram como fundos decorativos da face.

| Chave | Arquivo | Onde | Sem a imagem |
|---|---|---|---|
| `portao` | `portao-painel.webp` | Painel do Portão: a entrada da vila e os cinco rostos do Monte Hokage ao pôr do sol (foco 72% × 45%) | Cena SVG de Konoha |
| `arcade` | `arcade-painel.webp` | Painel do Arcade: o Uchiha diante do Orochimaru na roleta de pedra, ao crepúsculo (foco 55% × 50%) | Arte da capa do Arcade |
| `jornada` | `jornada-painel.webp` | Painel da História: o Time 7, com o Naruto à direita (foco 85% × 50%) | Capa da História |
| `caminho-ninja` | `caminho-ninja-painel.webp` | Painel da Campanha: ninja de costas diante da trilha bifurcada (foco 84% × 28%) | Fundo do painel |
| `capa-arcade` | `arcade.webp` | Capa do Arcade no Portão (foco 55% × 49%) | Fundo da capa |
| `capa-historia`, `entrada-jornada` | `jornada.webp` | Capa da História no Portão (foco 78% × 40%) e cena inteira, fora do painel (foco 62% × 46%) | Cena de Konoha |
| `capa-campanha` | `caminho-ninja.webp` | Capa da Campanha no Portão (foco 72% × 45%) | Fundo da capa |
| `perspectiva-naruto`, `perspectiva-sasuke` | `dia`, `noite` | Pôsteres das perspectivas da História. O do Naruto foca o Naruto no telhado, abaixo do Monte Hokage (68% × 78%); no card, o do Sasuke é reenquadrado e clareado | Painel de perspectiva |
| `arco-waves`, `arco-exam`, `arco-sannin`, `arco-retrieval` | `waves`, `chunnin`, `sannin`, `sasuke` | Arcos da História: faixa de arcos, trilha e miniatura | Cenário do estágio |
| `g1`, `g2`, `g3` | os mesmos | Estágios da Campanha | Cenário do estágio |
| `roleta` | `noite.jpg` | Barraca do sorteio da origem | Vila à noite |
| (pasta `bau`) | `public/img/bau/fechado.webp`, `abrindo`, `aberto` (1024 × 1024, transparência) | Baú que se abre na relíquia da vitória do Arcade | A relíquia aparece direto |
| (pasta `perigo`) | `public/img/perigo/genin.webp`, `chunin`, `jounin`, `chefe` (1024 × 1024) | Símbolo de perigo do confronto no círculo do mapa do Arcade | Arte do estágio |
| `roleta-genin`, `roleta-chunin`, `roleta-jounin`, `roleta-boss` | `roleta-genin.webp`, `roleta-chunin.webp`, `roleta-jounin.webp`, `roleta-chefe.webp` (2880 × 1920) | Fundo de página do Arcade por categoria | Vila à noite |

As vistas da barraca mostram o campo de treino em Konoha com três troncos e a torre, a arena do Exame, a floresta e o Vale do Fim. A encosta das vistas Genin e Chunin é coberta por vegetação. A arena da luta usa seus próprios cenários desenhados.

`sasuke2` (Itachi e Sasuke) está reservada para a perspectiva do Sasuke na História ([historia-sasuke.md](jornada/historia-sasuke.md)). As artes antigas dos pergaminhos do Portão estão em [`public/reserva/portao-pergaminhos/`](../public/reserva/portao-pergaminhos/LEIAME.md), fora do build.

## Locais

Cada parada da História pode ter um local (`scene` nos dados, `src/data/jornada/stages.ts`); sem ele, vale o cenário do estágio. A lista está em `src/data/jornada/scenes.ts` e o desenho em `prototype/styles/scenes.css`, em SVG próprio.

| Local | Situação | Paradas |
|---|---|---|
| Konoha: torre redonda e telhados | Feito | Naruto × Mizuki, Formatura, Teste do sino, Invasão, Hospital de Konoha, Naruto × Sasuke, O Sasuke foi embora |
| Floresta da Morte | Feito | Ninjas da Grama, Floresta da Morte, Trio da Chuva |
| Vale do Fim | Feito | Vale do Fim |
| Academia, Ponte das Ondas, Arena do Exame, Hospital, Tanzaku | A fazer | — |

Na luta, o local fica no alto, atrás dos inimigos, e some antes dos botões.

## Personagens

Decidido com o usuário: **a arte oficial é liberada nos retratos de personagens e nas ilustrações das vagas**. Quem joga deve reconhecer a personagem pelas cores, roupas, acessórios e silhueta.

- Os arquivos entram em `public/img/` ([instruções](../public/img/LEIAME.md)). A chave do retrato aponta para o WebP de 256 × 256 usado no Arcade, na História, na Campanha e no avatar. Os quadros de destaque das cenas da História têm [versões próprias em 512 e 1024 px](../public/img/cenas/retratos/LEIAME.md).
- Sem o arquivo, vale o desenho em SVG, então nenhuma tela depende de imagem.
- Os direitos dessas imagens são dos detentores e não entram na licença MIT do código. A arte é retirada se houver pedido.
- Cenários desenhados, ícones e demais ornamentos são desenho próprio. **Símbolos da obra** (liberados pelo usuário): a folha de Konoha, a Névoa, a Areia e o Som (nas bandanas e no `ICONS`), o leque Uchiha, o redemoinho Uzumaki e as presas Inuzuka seguem o desenho da obra, em SVG no `art.ts`. Hyuuga, Nara, Akimichi, Yamanaka, Aburame e Senju são desenhos próprios, à espera de referência do usuário.
- **Um desenho por personagem** (`prototype/portraits/`): o SVG de reserva segue a aparência do personagem na obra (cabelo, olhos, marcas, traje, acessório), em traço próprio com contorno de tinta. As peças comuns ficam em `kit.ts`; cabelo e traje são de cada um (`konoha.ts`, `villains.ts`, `generic.ts`).
  - **Genéricos lembram a origem, sem copiar o nomeado**: o Uchiha genérico tem o cabelo preto e a gola alta, mas não a franja do Sasuke; ninjas das vilas levam o traje típico (respirador da Chuva, chapéu de palha da Grama, turbante da Areia).
  - Tem que se ler de 24px (ordem de iniciativa) a 170px (cena): o que distingue é silhueta, cabelo e cor, não detalhe fino.
  - **Retrato de fúria** (só visual, `src/data/portraits.ts`): com metade do HP ou menos, o lutador mostra outra face (Kakashi revela o Sharingan, Neji ativa o Byakugan, Zabuza e Haku perdem a máscara, Gaara enlouquece, o Quarteto do Som entra na marca da maldição nível 2). Forma ligada pelo roteiro e visual escolhido pelo jogador têm prioridade.
  - Conferência: o cenário `meta.portraits` do UI Lab mostra todos lado a lado, e `tests/portraits.test.ts` garante que toda chave dos dados tem desenho e que nenhum se repete.
- **Nada de rostos desenhados nos cenários em SVG.** Rostos só nos retratos e nas ilustrações das vagas.

### Ficha de estilo dos retratos

Esta ficha existe para que um retrato novo, ou refeito, saia no mesmo estilo dos outros, seja qual for a ferramenta ou o agente. O passo a passo está na skill [`novo-retrato`](../.claude/skills/novo-retrato/SKILL.md), e o registro de cada arquivo em [`public/img/retratos.json`](../public/img/retratos.json).

| Item | Padrão (tirado dos retratos atuais) |
|---|---|
| Formato | WebP quadrado, 256 × 256, até 30 KB |
| Enquadramento | Busto de frente, do peito para cima; a cabeça ocupa o terço de cima e o centro, sem cortar o cabelo nem a bandana |
| Traço | Anime em cel shading: contorno limpo, sombra em duas ou três tonalidades, sem brilho exagerado nem textura de pintura |
| Rosto | Fiel à obra no formato, olhos e marcas; expressão própria do personagem. Fora: olhos enormes, queixo fino demais e sombra chapada |
| Fundo | Liso, uma cor só e discreta, com textura leve de papel, sem cenário, disco ou moldura. Tons frios (azul-petróleo, ardósia) nos aliados e nos vilões; a cor não pode brigar com o vermelho de perigo da interface |
| Leitura | Tem que se reconhecer de 24px a 170px: silhueta, cabelo, cor do traje e acessório |
| Variantes | Mesma pessoa, mesmo enquadramento e mesmo fundo; muda só o que a forma muda (Sharingan, marca da maldição, sem máscara) |
| Nunca | Texto, logotipo, marca-d'água, assinatura ou moldura |

**Como os retratos são feitos:**

1. **Imagens-modelo**: o usuário escolhe imagens com as características que quer (traço, enquadramento, expressão, detalhe do traje) e as guarda em `prototype/lab/refs/<chave>` (fora do git e do jogo; a galeria do UI Lab mostra cada uma ao lado do retrato).
2. **Instrução**: um texto curto dizendo o que pegar de cada imagem e o que seguir da tabela acima. Para manter a série, junte dois retratos já aprovados do mesmo grupo (aliados ou vilões).
3. **Geração** pela ferramenta de IA.
4. **Revisão humana**: o usuário compara na galeria, em tamanho pequeno e grande, e pede ajustes até aprovar. Cada pedido vai para `ajustes` no manifesto.

## Celular e desktop

Decidido com o usuário: **celular e desktop são pares**. Compartilham regras, estado, mecânicas e identidade visual, mas cada um tem a sua composição. O desktop **compõe** a tela de outro jeito (colunas, painéis laterais fixos, menos rolagem) em vez de ampliar a do celular. Nenhuma regra muda com a largura: o layout é só CSS (Grid com `grid-template-areas`) e, quando falta um painel, HTML de apresentação, nunca lógica duplicada.

**A composição olha a largura e a altura.**

| Faixa | Condição | Composição |
|---|---|---|
| Celular | < 600px | Vertical, por prioridade; a base de todo arquivo de estilo |
| Tablet | ≥ 600px, fora do desktop | A ordem do celular usando a largura: coluna até 860px (`--col-max`), cena e letreiro maiores, cards e painéis em duas colunas, roda pela altura. Barra inferior, sem barra lateral. O celular deitado (altura < 560) também fica aqui |
| Desktop | ≥ 900px **e** altura ≥ 560px | Colunas e painéis laterais, com `--shell-max` de 1920px. Tablet deitado é desktop compacto. No Portão e nas telas de modo, a barra lateral entra a partir de 1024px; abaixo disso, a barra inferior |
| Widescreen | ≥ 1280px **e** altura ≥ 560px | Mais uma região (equipe, campo e ações; contexto ao lado do mapa) |
| Monitor grande | ≥ 2200px **e** altura ≥ 1200px | Casca até 3600px. A unidade `--ui-unit` cresce com a menor dimensão até 1,8× e dimensiona texto, ícones, alvos e espaços |
| Compacta | desktop **e** altura ≤ 720px | Menos detalhe: cena, roda e citação menores, técnicas da luta duas por linha com botões mais baixos, legenda da roda em três colunas |
| Piso | desktop **e** altura < 620px (`--floor-h`) | A tela é montada com 620px de altura e a página rola um pouco, em vez de espremer e sobrepor |
| Toque | `pointer: coarse` | Alvos de pelo menos 44px (`--tap`); as dicas abrem com o toque longo |

- **Componentes olham o próprio espaço** (container queries), não só a tela: o card troca o arranjo pela própria largura, e a citação sai quando o painel fica baixo ou estreito.
- **Cada peça no seu espaço** (decidido com o usuário): em todas as telas, as peças ocupam células de uma grade com o mesmo espaçamento (`--gap`, `--gap-lg`) e nada cruza a borda de nada. Ornamento (selo, kunai) fica dentro da própria peça; a única coisa sobre um painel é a placa de título que pertence a ele. Quando falta espaço, as peças saem nesta ordem: 1) citação; 2) descrição do card (encurta, depois some); 3) números da ficha. **Nunca saem**: botão de ação, progresso da partida salva e título.
- **Barra lateral**: de 128 a 160px, igual em todas as telas do desktop, e rola por dentro se faltar altura.
- **Escala fluida pela menor dimensão**: arte, retratos e roda usam `clamp` com `min(vw, vh)`, para crescer com a tela sem estourar a altura.
- **Janelas**: 520px no celular, 720px no tablet e 860px no desktop (`--modal-max`). Em monitor grande, o limite acompanha a unidade da interface.
- **Posição das janelas**: popups flutuantes abrem no centro da tela, com rolagem dentro da moldura quando falta altura. A entrada anima a opacidade ou a escala a partir do próprio centro. Os leitores e editores que ocupam toda a tela usam o espaço disponível.
- **Quanto menos rolagem, melhor** (pedido do usuário). No desktop, trilha, mapa e luta cabem na janela pelo layout, não por um número: o corpo tem a altura da tela e a tela do jogo ocupa o que sobra entre a barra e o rodapé. Só a trilha, a carta e as colunas rolam por dentro, e só se faltar altura. As medidas que pesam na altura acompanham a janela com `clamp(mín, Xvh, máx)`.
- **Layout fluido**: as colunas laterais usam proporções com limites, e as grades `repeat(auto-fill, minmax(...))` ganham colunas quando sobra largura. O detalhe acompanha a altura: abaixo de 760px só o essencial, a partir de 880px a ficha completa.

A CSS não aceita `var()` em `@media`, então as condições se repetem nas telas. A referência fica no topo de `prototype/styles/base.css` e, para o TS, em `prototype/layout.ts` (`DESK`, `WIDE`).

**Toda tela nova** precisa das composições de celular, tablet e desktop, conferidas nos tamanhos reais da área do navegador, sem rolagem horizontal. As referências: 360×780 e 390×844 (celular), 768×1024 e 820×1180 (tablet em pé), 1024×720, 1024×768 e 1180×820 (tablet deitado e notebook pequeno), 1280×620, 1280×800, 1366×657 e 1440×900 (notebook), 1536×730, 1920×950 e 1920×1080 (Full HD), 2560×1440 (2K) e 3840×2160 (4K). A conferência é feita pelo UI Lab ([skill `revisar-visual`](../.claude/skills/revisar-visual/SKILL.md)).

O que espera decisão do usuário está em [decisoes.md](decisoes.md).
