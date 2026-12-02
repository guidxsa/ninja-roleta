---
objetivo: Tirar o papel da navegação - título dos cards em placa de chumbo com o carimbo e o letreiro do modo, frase do painel como subtítulo do letreiro e janelas com aba de pasta e capa de selo - no Portão, nas telas de modo (com o lobby do Arcade), no Registro e nas janelas de perfil, avatar, nome e classe.
escopo: ["prototype/gate.ts", "prototype/gateCover.ts", "prototype/modeCard.ts", "prototype/registry.ts", "prototype/playerName.ts", "prototype/roleta/screens/lobby.ts", "prototype/jornada/index.ts", "prototype/jornada/storyCover.ts", "prototype/art.ts", "prototype/styles/**", "src/data/strings/**", "prototype/lab/scenarios/gate.ts", "prototype/lab/scenarios/meta.ts", "docs/visual/menus.md", "docs/visual/componentes/livro-bingo.md", "docs/visual.md", "prototype/fonts/LEIAME.md", "docs/tarefas/menus-chumbo.md", "changelog.d/menus-chumbo.md"]
fora: ["src/core/**", "src/data/balance*", "src/data/roleta/**", "src/data/jornada/**", "prototype/roleta/screens/battle.ts", "prototype/roleta/screens/end.ts", "prototype/roleta/screens/rewards.ts", "prototype/jornada/battle.ts", "prototype/jornada/scene.ts", "scripts/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (gate.home, gate.home:full, gate.profile, gate.avatar, gate.name, roleta.lobby, roleta.lobby:full, jornada.story.pick, jornada.story.dialog, jornada.path.setup, jornada.path.menu, jornada.path.random, meta.registry.history:open, meta.registry.bingo:arcade-lobby) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "nenhuma etiqueta, tira, aba ou capa de papel claro nessas telas; a ficha de cartaz do Livro Bingo continua papel (objeto)", "o título de cada card leva o carimbo vermelho na forma do modo do card", "texto com contraste AA sobre a arte e sobre o chumbo", "nenhum data-* nem classe que é contrato com o código mudou (lista em docs/visual/menus.md)", "as janelas das runs (relíquias, moveset, talentos, Ficha do Arcade) não mudam"]
agente: claude
superficie: ["menus", "componentes/livro-bingo"]
aprovado: 2026-12-02
---

# Menus sem papel: título com carimbo, subtítulo do letreiro e janela com aba

## Pedido
Terceira tarefa do lote "identidade em todas as telas". O [estudo](https://claude.ai/artifact/QW5oddB2kNzq1jC5e25mYp) trouxe três decisões, e o usuário respondeu (02/12/2026): "Decisão 1: mistura de A e C. Decisão 2: A. Decisão 3: mistura de A e C." O estudo mostra, na seção "O que você escolheu", como as misturas foram entendidas.
- **Título dos cards (A com C):** a placa de chumbo inclinada, com filete dourado e sombra dura, vem de A. Dentro dela, o carimbo vermelho na forma do modo e o nome em pincel maior, com a sombra dura vermelha do letreiro, vêm de C.
- **Frase do painel (A):** vira subtítulo do letreiro, em HUD marfim com sombra dura, sem placa.
- **Janela (A com C):** o título sai numa aba de pasta no alto, que vem de C, com o selo vermelho da seção e o título em HUD dourado, que vêm de A.
  - Ajuste pedido pelo usuário depois de ver a maquete: "não precisa desse cabeçalho contendo o botão de fechar. Ele pode ficar com a parte do 'Ficha do ninja' um pouco mais esticada e o botão de fechar ao lado".
  - Na segunda volta, ele explicou: "era ele ligeiramente maior com o botão de fechar no mesmo cabeçalho. Como se fosse uma aba do Google".
  - Fica então uma aba como a de um navegador: um pouco mais larga que o título, com o X dentro dela, à direita, e sem faixa de cabeçalho dentro da janela.
- O lobby do Arcade entra nesta tarefa, e o Claude faz também o visual, como exceção pedida para o lote.

## Contexto
- A Base em chumbo está em `docs/visual.md` (#174): o papel só fica nos objetos do mundo, e cada modo tem uma forma (`--forma-arcade`, `--forma-historia`, `--forma-campanha`).
- `docs/visual/menus.md` está marcado "a converter". O que ainda é papel nos menus:
  - a etiqueta do título (`shinobi/cards-etiqueta.css`);
  - as tiras dos painéis (a frase do Arcade, os estágios da Campanha, a citação da História);
  - a aba do perfil no celular e a janela da Ficha do ninja (`perfil-selo.css`, `--profile-paper`);
  - a tela do nome (`playerName.ts`, `.parchment`);
  - a capa das janelas (o Registro e as janelas `.modal-head` da História e da Campanha);
  - a ficha de papel da classe e a faixa de papel da classe aleatória.
- As janelas dos menus já dividem a estrutura `.modal > .modal-body > .modal-head`.

## Plano
1. **Título dos cards** (capas do Portão; Aventureiro e Ninja Experiente no Arcade e na Campanha; Naruto e Sasuke na História):
   - a etiqueta de papel vira placa de chumbo (`--chumbo-painel`, filete dourado, −2°, sombra dura);
   - o nome fica em `--font-display` marfim com a sombra dura vermelha do letreiro;
   - à esquerda do nome, o carimbo vermelho na forma do modo: anel no Arcade, requadro na História, losango na Campanha. Dentro do carimbo vai o kanji do modo, do recorte da fonte: 運 no Arcade, 話 na História, 道 na Campanha;
   - o carimbo é decorativo (`aria-hidden`). A forma vem de `--forma-*` em `::before`.
2. **Aba do perfil no celular:** a mesma placa, com o avatar no lugar do carimbo.
3. **Frase do painel:** a tira sai, e a frase vira um subtítulo logo abaixo do letreiro, em `--font-hud` marfim com sombra dura, em até duas linhas. Isso vale para a frase do Arcade, a citação da História (com o autor numa linha menor) e os estágios da Campanha (a dica dos estágios fica num ⓘ ao lado, item 7).
4. **Janela** (perfil, avatar, nome, Registro, perspectiva da História, escolha da classe, classe aleatória):
   - o título sai numa aba no alto, como a de um navegador (`--recorte-aba`, `--chumbo-placa`), um pouco mais larga que o título;
   - na aba ficam o selo vermelho da seção, o título em `--font-hud` dourado e, à direita, o X (alvo de 44 px no toque);
   - não há faixa de cabeçalho dentro da janela: um filete dourado separa a aba do corpo, que é `--chumbo-painel`;
   - o campo do nome usa o fundo da arena com filete, e o foco é dourado;
   - a ficha da classe selecionada e a faixa da recompensa da classe aleatória viram placas de chumbo; as silhuetas do Ninja Experiente ficam em traço claro sobre chumbo;
   - a regra vale só para as janelas dos menus (seletores próprios); as janelas das runs não mudam aqui.
5. **Registro:** a capa de pergaminho vira a aba e o selo 歴. A seção do Livro Bingo segue a janela, e a ficha de cartaz continua papel, porque é objeto.
6. **Docs:** `docs/visual/menus.md` (título, frase, janela, aba do perfil, tela do nome, sem a marca "a converter"), a nota do `componentes/livro-bingo.md` e, se entrar kanji novo no recorte, o `prototype/fonts/LEIAME.md`. Fragmento `changelog.d/menus-chumbo.md`.

7. **Ajustes da avaliação do Impeccable** (feita a pedido do usuário antes da aprovação, sem mudar o desenho escolhido):
   - **Contraste do subtítulo sobre a arte:** o subtítulo leva um contorno de tinta em volta das letras (`paint-order` com traço sumi), além da sombra dura. Assim ele passa no AA mesmo sobre a arte clara da História, sem faixa escura no meio da ilustração.
   - **Título que cabe no card:** o pincel maior e o carimbo seguem a largura do card (container query), numa linha só e com o mesmo tamanho em toda a faixa. "Ninja Experiente" é o caso mais longo.
   - **Carimbo pequeno legível:** o carimbo tem pelo menos 28 px, com o kanji em 14 px ou mais. O requadro de mangá usa a diagonal bem marcada, para se distinguir do quadrado.
   - **Aba da janela no toque:** a aba tem pelo menos 44 px de altura no toque, porque o X mora nela. O item "no celular, a aba é mais baixa" sai. Títulos longos quebram com reticências, e o nome inteiro fica no `aria-label` da janela.
   - **Estágios da Campanha:** a dica dos estágios sai do subtítulo e vai para um ⓘ ao lado dele (texto não vira botão).

## Fora do escopo
- As runs (trilha, cena, loja, mapa), o combate e as janelas das runs: relíquias, moveset, talentos e a Ficha do Arcade.
- A arte dos painéis e das capas, os textos (fora um rótulo novo, se faltar) e a ordem dos cards.

## Decisões para o usuário
- **Kanji do carimbo:** 運 ("sorte") no Arcade, 話 ("história") na História e 道 ("caminho") na Campanha, os três que o estudo mostrou. Se algum não estiver no recorte da fonte, entra no recorte (`prototype/fonts/LEIAME.md`).
- **Selo de cada janela:** 忍 no perfil e no nome, 歴 no Registro, o selo de cada perspectiva (que já existe) na História e 道 na escolha da classe e na classe aleatória.

## Achados
- **Letra de mão fora do papel:** o nome no selo do perfil da barra lateral ("Registre seu nome") e o nome dos arcos na janela da perspectiva ainda usam `--font-hand` sobre chumbo. A Base nova deixa a manuscrita só para os objetos de papel. Não mudei, porque nenhuma das duas peças estava no estudo. Fica para decidir junto com o selo do perfil.
- **Avaliação do Impeccable:** feita sem a skill instalada (o texto da versão fixada foi lido à mão, sem rodar o binário nem o detector), em contexto único. Os ajustes que ela pediu estão no item 7 do Plano.
