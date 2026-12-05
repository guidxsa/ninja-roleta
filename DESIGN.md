---
name: Ninshu Roots
description: Placas de chumbo com filete dourado e laca vermelha sobre o palco noturno das artes; papel só nos objetos do mundo.
colors:
  primary: "#b5161f"
  primary-bright: "#c92a31"
  primary-deep: "#5e0b10"
  primary-ink: "#f6ecd6"
  gold: "#b8954f"
  gold-bright: "#dcbd78"
  gold-deep: "#6e5428"
  sumi-bg: "#1a1918"
  sumi-bg-raised: "#24221f"
  sumi-surface: "#292725"
  sumi-surface-2: "#302d2a"
  sumi-surface-3: "#36332f"
  sumi-line: "#36332f"
  steel: "#8a919a"
  sumi-text: "#ece3d0"
  sumi-muted: "#afa79b"
  chumbo-fundo: "#121417"
  chumbo-painel: "#202226"
  chumbo-placa: "#282a2e"
  filete: "#8d7345"
  paper: "#e8dcc0"
  paper-deep: "#d4c39e"
  paper-ink: "#24190f"
  paper-muted: "#574632"
  wood: "#4a2f1c"
  hp: "#5f9a5c"
  hp-low: "#c4412c"
  chakra: "#3d6fc4"
  good: "#7fb476"
  bad: "#dc5a4f"
  jinchuuriki: "#e0682e"
typography:
  display:
    fontFamily: "Shojumaru, Impact, 'Arial Black', serif"
    fontSize: "clamp(28px, 6vw, 56px)"
    fontWeight: 400
    lineHeight: 1.05
  hand:
    fontFamily: "Kalam, 'Segoe Print', 'Comic Sans MS', cursive"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: "'Zen Kaku Gothic New', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  hud:
    fontFamily: "'Barlow Condensed', 'Roboto Condensed', 'Arial Narrow', sans-serif"
    fontSize: "18px"
    fontWeight: 700
    letterSpacing: "0.08em"
  kanji:
    fontFamily: "'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', serif"
    fontSize: "26px"
    fontWeight: 400
    lineHeight: 1
rounded:
  base: "2px"
spacing:
  gap: "12px"
  gap-lg: "clamp(14px, 1.6vw, 28px)"
  tap: "36px"
  tap-touch: "44px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.hud}"
    rounded: "{rounded.base}"
    padding: "11px 14px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.primary-bright}"
  button-primary-active:
    backgroundColor: "{colors.primary-deep}"
  button-secondary:
    backgroundColor: "{colors.sumi-surface-2}"
    textColor: "{colors.sumi-text}"
    rounded: "{rounded.base}"
    padding: "11px 14px"
    height: "48px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.sumi-muted}"
    rounded: "{rounded.base}"
  panel:
    backgroundColor: "{colors.sumi-surface}"
    textColor: "{colors.sumi-text}"
    rounded: "{rounded.base}"
    padding: "12px"
  plate:
    backgroundColor: "{colors.chumbo-painel}"
    borderColor: "{colors.filete}"
    textColor: "{colors.sumi-text}"
    rounded: "{rounded.base}"
    padding: "12px 14px"
  plate-raised:
    backgroundColor: "{colors.chumbo-placa}"
    borderColor: "{colors.filete}"
    textColor: "{colors.sumi-text}"
  paper-object:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.paper-ink}"
    padding: "16px 16px 14px"
  chip:
    backgroundColor: "{colors.sumi-surface-3}"
    textColor: "{colors.sumi-text}"
    typography: "{typography.hud}"
    rounded: "{rounded.base}"
    padding: "1px 7px"
  seal:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    size: "40px"
---

# Design System: Ninshu Roots

A regra completa está em [docs/visual.md](docs/visual.md) (a Base) e nos contratos de superfície em [docs/visual/](docs/visual/). Este arquivo é o resumo para as ferramentas de design (Impeccable) e tem de dizer o mesmo que eles.

## Overview

**Creative North Star: "A Arena de Chumbo"**

A interface é feita de placas de chumbo com filete dourado e recorte, selos laqueados e carimbos, sobre o palco noturno das ilustrações. O vermelho é ação e perigo, o dourado é avanço e conquista. Quem conhece a obra deve sentir que está no mundo shinobi, mesmo sem nenhum personagem na tela, e cada tela deve parecer uma run de jogo, não um site.

**Se não é objeto, é chumbo.** O papel só aparece quando a peça é um objeto que existe no mundo: a carta do mapa da Campanha, a árvore de talentos pintada, o Livro Bingo e a ficha de cartaz. Cena, opções, resultados, relíquias, loja, trilha e fim de run são chumbo (decisão do usuário, 02/12/2026; o Arcade foi o piloto).

O letreiro do Portão usa `--font-display` e a escala fluida `--fs-brand`, de 36 a 90 px nas faixas padrão e com teto de 162 px em monitores grandes. A folha de Konoha em traço marfim sobre um azulejo vermelho identifica Ninshu Roots.

A voz é ritual (cada escolha tem gesto: carimbar, girar, abrir o baú), tensa e contida (vermelho raro, dourado só para conquista) e direta e legível (toque grande, números claros, a ambientação nunca atrapalha a função). Celular e desktop são pares, cada um com composição própria.

**Key Characteristics:**
- Placas de chumbo em três níveis, com filete dourado e recorte por tipo de peça.
- Uma forma por modo: anel no Arcade, requadro de mangá na História, losango de carta na Campanha.
- Vermelho laca para ação e perigo; dourado para avanço e conquista.
- A arte de cena é o palco; o texto nunca vai sobre o centro de uma ilustração.
- Movimento só explica gesto ou troca de estado.

## Colors

### Primary
- **Vermelho Laca** (#b5161f): ação e navegação (botão principal, abas, progresso) e também perigo, chefe e carimbo. `--primary` e `--accent` apontam para o mesmo vermelho, mas ficam separados para poder divergir. `--accent-text` é o vermelho para texto sobre chumbo.
- **Laca Viva** (#c92a31): hover. **Laca Funda** (#5e0b10): pressionado e sombra dura dos letreiros. **Marfim de Carimbo** (#f6ecd6): texto sobre o vermelho.

### Secondary
- **Dourado Envelhecido** (#b8954f) e o **filete** (#8d7345, `--filete`): borda de toda placa, avanço, conquista e destaque. **Ouro Claro** (#dcbd78) para o destaque ativo; **Ouro Fundo** (#6e5428).

### Neutral
- **Chumbo** (`--chumbo-fundo` #121417, `--chumbo-painel` #202226, `--chumbo-placa` #282a2e): o material da interface, da arena ao que fica em cima do painel.
- **Sumi** (#1a1918 a #24221f): o fundo geral das telas ainda não convertidas e da casca.
- **Texto Marfim** (#ece3d0) e **Cinza de Cinza** (#afa79b) para texto secundário.
- **Pergaminho** (#e8dcc0 / #d4c39e) com **Tinta de Papel** (#24190f): só nos objetos de papel; dentro deles o texto usa sempre os tons escuros do papel.

### Functional
- Vida #5f9a5c, vida baixa #c4412c, chakra #3d6fc4, bom #7fb476, ruim #dc5a4f, jinchuuriki #e0682e. Tipos de técnica têm cor própria (taijutsu, ninjutsu, genjutsu, médico, especial).

### Named Rules
**The Lacquer Rarity Rule.** O vermelho é ação ou perigo, nunca decoração. Se tudo na tela é vermelho, nada é ação.

**The Tokens Only Rule.** Cor, fonte, duração e forma só por `var(--...)`: os materiais (`--chumbo-*`, `--filete`), os recortes (`--recorte-*`) e as formas dos modos (`--forma-*`) em `prototype/styles/shinobi/base.css`. Cor solta existe apenas em arte: cenário, roda, cards de modo, carta do mapa e árvore pintada.

**The One Palette Rule.** Os três modos usam a mesma paleta. A cor de cada modo (ameixa no Arcade, as cores do arco na História, verde na Campanha) vive só na arte; o que distingue o modo na interface é a forma.

**Sumi.** Todas as telas usam o tema escuro, inclusive quando o aparelho prefere a aparência clara.

## Typography

**Display Font:** Shojumaru (com Impact, Arial Black)
**Body Font:** Zen Kaku Gothic New (com system-ui)
**Label/HUD Font:** Barlow Condensed
**Hand Font:** Kalam (só nos objetos de papel e na citação)
**Kanji Font:** Yuji Boku (recorte; kanji novo entra no recorte)

### Hierarchy
- **Display** (Shojumaru 400, escala fluida, 1.05): letreiro grande, título dos picos e dos cards de modo, com sombra dura `2px 2px 0` em vermelho fundo.
- **HUD** (Barlow Condensed 600/700, 13 a 18px, +0.05 a +0.14em): números, rótulos, botões, chips, nomes e títulos em placa de chumbo.
- **Body** (Zen Kaku 400/700, 15px, 1.5): texto corrido, inclusive o texto da cena.
- **Hand** (Kalam 700): só dentro dos objetos de papel e na citação do rodapé.
- **Kanji** (Yuji Boku, 64% do lado do selo): selos e carimbos, nunca texto corrido.

### Named Rules
**The One Brush Rule.** Pincel (display) só em letreiro grande. Texto de leitura nunca usa display nem hand.

## Layout

Celular e desktop são pares, cada um com composição própria. Celular: coluna vertical (largura útil até 520px, 860px em tablet), um toque por ação, botões grandes e CTA fixo no pé (`.sticky-cta`). Desktop (≥ 900 × 560 px): barra lateral persistente, painéis em colunas e `--shell-max` de 1920px. A partir de 1280 × 560 px, as telas de jogo podem abrir uma terceira região. Com menos de 620px de altura, a página rola.

Em monitores grandes (≥ 2200 × 1200 px), `--shell-max` sobe para 3600px, e a unidade `--ui-unit` cresce de 1,1× a 1,8× e dimensiona os tokens `--fs-*`, `--sp-*`, a navegação, os alvos e as peças de jogo.

O ritmo parte de `--gap` de 12px e usa `--gap-lg` fluido no desktop. Os alvos partem de 36px, ou 44px em ponteiro grosseiro.

**Cada peça no seu espaço.** A arte preenche a célula com foco nos rostos, sem vazar; peças não se sobrepõem nem cruzam bordas. A forma de cada imagem é lida no build e reservada, para nada pular ao carregar.

**Barra de run.** No piloto do Arcade, a barra fixa no alto reúne retrato, vida e chakra, selos de passiva, relíquias, bolsa e a Ficha; é o modelo para a História e a Campanha.

## Elevation & Depth

Profundidade vem dos três níveis de chumbo e do filete, não de sombra difusa. Estado ativo se marca com filete dourado ou vermelho e sombra dura. Dicas usam sombra larga e escura só por serem flutuantes.

### Named Rules
**The Hard Shadow Rule.** Sombra é o próprio recorte deslocado ou um letreiro duro. Nada de sombra difusa genérica em painel.

## Shapes

Cantos retos (`--radius: 2px`) e **chanfro** (`--cut` 10px, 6px pequeno, 14px em janelas) como assinatura das placas. Recortes comuns: `--recorte-chanfro`, `--recorte-placa` (os quatro cantos) e `--recorte-aba` (aba no canto de cima); a forma muda com o tipo da peça (vilão, técnica, relíquia, resultado). A peça que identifica o modo leva a forma dele: `--forma-arcade` (anel), `--forma-historia` (requadro de mangá com o pé em diagonal), `--forma-campanha` (losango). O recorte vive em `::before` e `::after`, nunca no elemento, para não cortar números flutuantes e o foco. Selos são quadrados laqueados levemente tortos (-3°). Ícones são SVG 24×24 em `currentColor`, traço único, nunca emoji.

## Components

### Buttons
- **Primary:** laca vermelha, HUD caixa alta 18px, filete dourado interno e base mais escura (inset), mínimo 48px (56px em `.big`). Foco: anel dourado por dentro, porque o chanfro cortaria o contorno.
- **Hover / Active:** laca viva no hover, laca funda e 1px para baixo no toque.
- **Secondary:** chumbo com filete; hover leva o filete ao dourado. Foco por contorno dourado de 2px.
- **Ghost:** transparente, mutado; hover sublinha em vermelho. **Perigo** (Abandonar, Desistir): discreto, em `--accent-text`, separado da ação principal.
- **Regra:** botão tem ícone, nome e números principais; efeitos e bloqueios vão para a dica.

### Plates
- **Placa** (`--chumbo-painel` com `--filete`): cards, fichas, janelas, a cena narrativa e o relatório de missão.
- **Placa elevada** (`--chumbo-placa`): chip, estação, slot e botão secundário sobre um painel.
- **Medalhão**: chumbo e ouro, com a raridade no aro; resultado da roda e relíquia ganha.

### Paper objects
Só a carta do mapa, a árvore pintada, o Livro Bingo e a ficha de cartaz. O `.parchment`, a nuvem em espiral e a faixa de pergaminho saem da interface; ficam nesses objetos e na arte.

### Chips
Etiquetas retas em HUD 13px; cor só no filete e no ícone; variantes de bom, ruim, jinchuuriki, dificuldade e tier.

### Seal (Hanko)
Quadrado laqueado com kanji em pincel, torto como carimbo; variantes ouro e fantasma; entrada animada de carimbo. Nos picos, vira o carimbo grande.

### Tips
Cartão de chumbo ao lado do item, sem linha; abre por mouse, toque, foco por teclado e botão bloqueado; fecha com Esc, toque fora ou um segundo toque.

### Roda (assinatura)
A roda é a peça central do Arcade: sozinha no centro, com aro de chumbo e fatias de tinta opaca. Os nomes nunca somem depois do resultado. O resultado é lido pelo leitor de tela; só o modo Instantâneo pula o giro ([contrato da roleta](docs/visual/componentes/roleta.md)).

### Movimento
Responde a um gesto ou explica troca de estado. O carimbo (hanko 道) firma a escolha; pincelada liga cenas em sequência; a relíquia antiga se desfaz em tinta; o baú abre em três tempos. Durações pelos tokens `--dur-*`; o conteúdo já nasce visível; com `prefers-reduced-motion` saem deslocamento e pincelada e ficam cor e opacidade.

## Do's and Don'ts

### Do:
- **Do** usar placas de chumbo com filete e recorte, selos e carimbos no lugar de componentes genéricos.
- **Do** dar à peça que identifica o modo a forma dele (anel, requadro, losango).
- **Do** usar só tokens `var(--...)`.
- **Do** manter o recorte em `::before`/`::after` e o foco por dentro quando o elemento é chanfrado.
- **Do** usar SVG de `ICONS` em `art.ts` (`icon(nome)`) para todo ícone.
- **Do** manter botões simples (ícone, nome, números) e levar regras e motivos de bloqueio para a dica.
- **Do** preservar ids, `data-*` e classes que o TS consulta (`.primary`, `.jf`, `.sticky-cta`); o visual não mexe nelas.
- **Do** garantir teclado, leitor de tela e `prefers-reduced-motion` em todo gesto novo.

### Don't:
- **Don't** usar papel claro como interface: pergaminho, tira ou etiqueta de papel fora dos objetos do mundo.
- **Don't** dar uma cor de interface a cada modo; a cor do modo fica na arte.
- **Don't** usar emoji como ícone (exceção: o texto de compartilhar).
- **Don't** usar cantos arredondados, cards genéricos, gradientes modernos ou sombras difusas.
- **Don't** usar neon, glassmorphism ou estética de painel gamer/e-sports.
- **Don't** sobrepor peças, deixar a arte vazar ou cruzar a borda; cada peça fica no seu espaço.
- **Don't** usar o pincel (display) ou a manuscrita em texto de leitura.
- **Don't** pôr cor solta no CSS fora de arte, nem deixar o visual mudar regra, fórmula ou balanceamento.
- **Don't** depender de arte de terceiros: retratos são opcionais e o desenho em SVG próprio sempre fecha a tela.
