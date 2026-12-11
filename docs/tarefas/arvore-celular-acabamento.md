---
objetivo: Acabamento da tela única da árvore em raízes do Comum (mapa fixo, recorte do ramo, coluna do PC, legenda, rota e ficha embaixo), portando o CSS do estudo de desenho aprovado, no celular e no PC. Tirar o CSS morto da câmera e do círculo antigo.
escopo: ["prototype/styles/**", "prototype/jornada/rootTreeScreen.ts", "prototype/lab/**", "docs/visual/componentes/arvore-talentos.md", "docs/tarefas/arvore-celular-acabamento.md", "changelog.d/arvore-celular-acabamento.md"]
fora: ["src/**", "prototype/roleta/**", "tests/**", "public/img/**"]
pronto: ["npm run check verde", "fotos do UI Lab (jornada.talents:raizes-inicio, :raizes, :raizes-centro, :path e :uchiha) em 360, 390, 768, 1024, 1280 e 1440 px, com e sem movimento, sem rolagem horizontal nem erro no console", "fotos com interação: recorte de um ramo aberto, ficha aberta no celular e no PC, filtro da legenda ligado", "selos, estados, ícones dos ramos e emblema do centro como no estudo; alvos de 44 px no celular", "PC sem espaço morto: coluna da esquerda, mapa e a faixa da ficha sob o mapa", "contraste AA nos textos (nomes dos ramos, fileiras, legenda, ficha, contador de pontos)", "CSS morto da câmera e do círculo antigo removido (.jt-root, .jt-stage, .jt-rlines, .jt-mini, .jt-tools e o que só servia a eles)", "classes, ids e data-* do TS sem mudança", "2ª rodada: no PC, o mapa tem tamanho fixo e não muda ao abrir ou fechar a ficha; sem ficha, fica um espaço vazio embaixo", "2ª rodada: nenhum texto torto (conferir em escala de tela 125% e 150%)", "2ª rodada: sai do CSS o --tree-motif antigo de cada classe (o TS agora põe o símbolo do Arcade)", "2ª rodada: cabeçalho da árvore em raízes recomposto na identidade da Campanha, sem o nome do ninja como subtítulo do título"]
agente: codex
superficie: ["componentes/arvore-talentos"]
aprovado: 2026-12-05
---

# Árvore em raízes: tela única (acabamento)

## Pedido
O usuário aprovou a direção do estudo do Codex para a árvore do Comum ("Aprovado", 05/12/2026). O Claude montou a estrutura na branch `feature/arvore-celular`, com CSS mínimo. Esta tarefa leva a tela ao desenho do estudo.

## Briefing visual
- **Referência principal**: o estudo aprovado, fora do repositório:
  - `C:\Users\guird\AppData\Local\Temp\claude\s\533079333222\scratchpad\estudo-codex\estudo.html`;
  - `proposta.md` e as fotos `foto-celular*.png` e `foto-pc*.png`, na mesma pasta.
- **Seguir**: `docs/visual.md` (Base) e `docs/visual/componentes/arvore-talentos.md` (seção "Árvore em raízes", já descreve a tela nova).
- **Arquivos**:
  - `prototype/styles/jornada-tree.css`: o bloco "Árvore em raízes" no fim é a estrutura mínima a substituir;
  - `prototype/styles/shinobi/mapa-arvore.css`: os temas e o CSS morto do círculo antigo.
- **O que fazer**:
  - portar o CSS do estudo para as classes reais (tabela abaixo);
  - placas de chumbo com chanfro (em `::before`/`::after`, AGENTS.md "Interface");
  - selos por estado e tier, ícones das combinações e emblema do centro;
  - rota em tracejado vermelho;
  - a ficha: no celular, no lugar da rota e da legenda; no PC, faixa de 3 colunas sob o mapa;
  - a lista dos ramos: grade de 3 no celular, coluna no PC.
- **Mapa do estudo para o código**:

  | Estudo | Código |
  |---|---|
  | `.app` | `.jt-rooted` |
  | `.layout` | `.jt-rlayout` |
  | `.board` | `.jt-rmap` |
  | `.board-head` | `.jt-rmap-head` |
  | `.plot` | `.jt-plot` |
  | `.chart` | `.jt-rchart` (`.ring`, `.rim`, `.edge`, `.combo`, `.on`, `.closed`, `.is-route`, `.dim`) |
  | `.node` | `.jt-rnode` (`.mark` quando não é tocável, `.sel`, `.is-route`, `.dim`, `.just`) |
  | `.seal` | `.jt-rseal` (`look-owned`, `look-available`, `look-noPoints`, `look-next`, `look-fog`, `look-excluded`; `tier-1` a `tier-7`) |
  | `.combo-icons` | `.jt-ricons` (`.trio`) |
  | `.root-label` | `.jt-rtag` (`.start`, `.middle`, `.end`) |
  | `.node-label` | `.jt-rname` |
  | `.row-label` | `.jt-rrow` |
  | `.branches` | `.jt-rbranches-box` com `.jt-rbranches` e `.jt-rbranch` (`.can`, `aria-pressed`) |
  | `.key` | `.jt-rkey-box` com `.jt-rkey` (`data-filter`, `aria-pressed`) |
  | `.route` | `.jt-rroute` e `.jt-rroute-go` |
  | `.detail` | `.jt-rdetail` (`.jt-rdetail-head`, `-name`, `-copy`, `-links`, `-action`) |
- **Não mudar**: nenhum TS fora da marcação de `headView` autorizada na 2ª rodada. As classes acima, `data-node`, `data-goto`, `data-filter`, `data-route`, `data-overview`, `data-dismiss`, `data-buy`, `data-learn`, `data-close`, `aria-pressed`. A quebra celular/PC é em 900 px, e o TS também a usa.
- **Atenção**: as posições dos selos vêm do TS (`left`/`top` em px). O tamanho do `.jt-plot` decide o raio do círculo; mudar a altura dele no CSS é permitido.
- **Cenários**: `jornada.talents:raizes-inicio`, `:raizes`, `:raizes-centro`, `:path`; e `jornada.talents:uchiha` para conferir que a tela em abas não quebrou.

## 2ª rodada (pedido do usuário, 05/12/2026)
O usuário aprovou o PC com quatro ajustes. O celular, ele revisa no staging.
1. **Mapa de tamanho fixo**: "deixe o tamanho do mapa da árvore fixo. Pode deixar um espaço vazio em baixo quando não há uma janela aberta. Não quero uma reconfiguração do tamanho". Hoje, no PC, abrir a ficha encolhe o `.jt-plot` (a linha do grid é `1fr`) e o círculo é redesenhado menor. A altura do mapa não pode depender da ficha: reserve a área da ficha sob o mapa sempre, vazia quando ela está fechada.
2. **Textos tortos**: "Alguns textos parecem estar tortos, como o 'Mapa da árvore'". O Claude não achou `transform` nem `rotate` aplicados aos textos e não reproduziu o defeito em escala 1x e 3x. O usuário usa Windows com escala de tela fracionária. Fotografe com `deviceScaleFactor` 1.25 e 1.5 e procure a causa: chanfro ou `clip-path` cortando o texto, meio pixel de `translate(-50%)`, negrito sintético, linha de base da Barlow Condensed... Corrija o que achar.
3. **Símbolo de fundo antigo**: o fundo usava os desenhos antigos (`--tree-motif` em `.jt-naruto`, `.jt-common`, `.jt-prodigy`, `.jt-uchiha` e `.jt-hyuuga`, no topo do `jornada-tree.css`). O TS agora põe o símbolo da roleta do Arcade em `--tree-motif`, por `style`, em todas as telas `.jtree-screen` (`themeMotif` em `prototype/jornada/theme.ts`, commit 5702446). Tire do CSS os motivos antigos. O padrão listrado do prodígio também sai: o TS cobre todas as classes. Confira o fundo das telas.
4. **Cabeçalho**: "essa parte não ficou boa. O nome do ninja estar nesse lugar não faz muito sentido pra mim e também é necessário analisar essa tela como uma composição da nova identidade visual do modo campanha". Hoje o cabeçalho (`headView` em `rootTreeScreen.ts`) mostra o retrato, "Árvore de talentos" em `--font-display`, o nome do ninja ao lado em letra pequena, o contador de pontos e o X. Recomponha o cabeçalho e a tela como um todo na identidade da Campanha (`docs/visual/`, telas da run da Campanha). O nome do ninja sai do subtítulo; se ele fizer sentido em outro lugar, você decide. Neste arquivo TS, você pode mexer **só na marcação do `headView`**, mantendo `data-close`, `.jt-points` e o `.has`/`.spent` dele. O resto do TS não muda.

## Fora do escopo
- O TS das telas, exceto a marcação de `headView` em `rootTreeScreen.ts` conforme a 2ª rodada.
- As regras.
- As outras classes em raízes.

## Achados
