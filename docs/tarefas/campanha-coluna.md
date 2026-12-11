---
objetivo: A coluna lateral da Mesa do estrategista (PC) fica com uma lógica só e menos carga. Uma barra de ações fixa no alto, sempre com Árvore · N pontos, Moveset e Loja, nessa ordem. Sai o botão Ficha, porque a Ficha já está inteira na coluna. Saem os botões soltos dentro das páginas e a loja embutida no pé da coluna. Os textos da Ficha passam no contraste WCAG AA sobre o chumbo. O rodapé do moveset perde o pedaço de pergaminho herdado da árvore.
escopo: ["prototype/jornada/mapTable.ts", "prototype/jornada/teamSheet.ts", "prototype/jornada/index.ts", "src/data/strings/jornada.ts", "prototype/styles/jornada-run.css", "prototype/styles/shinobi/mapa-arvore.css", "tests/**", "docs/visual/run-campanha.md", "docs/registro.md", "docs/decisoes.md", "docs/tarefas/campanha-coluna.md", "changelog.d/campanha-coluna.md"]
fora: ["src/core/**", "src/data/jornada/**", "src/data/balance.ts", "src/state/**", "prototype/roleta/**", "public/img/**"]
pronto: ["npm run check verde", "PC: a coluna tem, de cima para baixo, a barra de ações (Árvore · N pontos, Moveset, Loja; mesmo tamanho, uma linha, sem quebrar o texto) e a Ficha (abas da equipe, alto fixo, páginas)", "PC: sem botão Ficha, sem 'Trocar o moveset' nem 'Abrir a árvore' dentro das páginas e sem a loja embutida na coluna; a Loja abre a tela da loja em qualquer largura", "celular: a barra da run continua com Loja e Ficha; na Ficha em janela, os botões Trocar o moveset e Abrir a árvore continuam nas páginas", "contraste AA (4,5:1; 3:1 em texto grande) nos textos da Ficha fixa e da janela: nomes e papéis das abas, rótulos dos atributos, o título Registro da equipe e o ? dos nós desconhecidos do mapa, conferido pela mesma conta da auditoria (scratchpad contrast.cjs) em jornada.map:mid, meta.sheet.jornada:talents e :bag", "moveset (jornada.moveset:path) sem o fundo de pergaminho e serra no rodapé do Salvar", "teste: a barra de ações tem os três botões na ordem e a Ficha fixa não tem botões nas páginas", "fotos a 390, 1280 e 1920 px"]
agente: claude
superficie: ["run-campanha", "componentes/moveset"]
aprovado: 2026-12-05
---

# Coluna lateral da mesa: lógica, carga e contraste (estrutura)

## Pedido
O usuário olhou o piloto no staging (PR #228) e reprovou boa parte da tela no PC (05/12/2026):
- "Não faz sentido ter um botão de ficha se vai carregar toda a ficha na parte lateral."
- "A barra lateral parece sobrecarregada."
- "Os botões na barra lateral parecem estar despojados de qualquer jeito sem uma lógica definida. Muita poluição e quando você menos espera tem um botão de trocar o moveset e uma loja."
- "Na tela principal tem textos que são difíceis de ler por conta das cores escolhidas. Pode analisar com o impeccable, como por exemplo a ficha."
- "Na tela do moveset tem um botão que está carregando um fundo quebrado de pedaço de pergaminho."
- "O mapa está muito feio também": vai para o estudo de versões do Codex, fora desta tarefa.

## Contexto
**Auditoria de contraste.** O detector do Impeccable não abriu o navegador nesta máquina, então usei a mesma conta do WCAG na página renderizada. Ficam abaixo do AA:

| Onde | Texto | Contraste |
|---|---|---|
| Abas da equipe | Nomes dos apoios | 2,0:1 |
| Abas da equipe | "Líder" | 2,0:1 |
| Abas da equipe | "Apoio" | 1,05:1 |
| Abas da equipe | Nome do líder | 3,7:1 |
| Atributos | Rótulos (Tai, Nin, Gen, Speed, Res.) | 1,95:1 |
| Janela da Ficha | "Registro da equipe" e o kanji | 2,2:1 |
| Mapa | O "?" dos nós desconhecidos | 1,8:1 |

A causa é a Ficha nova reaproveitar classes da ficha de pergaminho antiga (`.jsheet-tab`, `.attr-list`, `.sheet-kicker`), cujas cores eram para papel claro.

**O pergaminho do moveset.** A tela reaproveita `.jtree-screen .jt-detail`, e o `shinobi/mapa-arvore.css` dá a essa regra o fundo de papel com a serra (`serra-rodape.webp`). O rodapé do Salvar herda o fundo.

## Plano
1. **Barra de ações** (`mapTable.ts`):
   - sempre Árvore · N pontos, Moveset e Loja, nessa ordem e do mesmo tamanho, no alto da coluna;
   - sai o botão Ficha;
   - sai a loja embutida (`[data-shop-dock]` na mesa, e o `dockShop` deixa de ser montado no mapa).
2. **Ficha fixa sem botões** (`teamSheet.ts`): os botões das páginas só aparecem na janela, que é a do celular e a do cabeçalho.
3. **Contraste** (`jornada-run.css`): cores por token para as abas, os atributos, o título e o "?" dentro da mesa e da janela. O desenho fica com o Codex.
4. **Moveset** (`shinobi/mapa-arvore.css`, uma linha): a regra do rodapé da árvore deixa de valer na tela do moveset.
5. Teste, contrato visual, registro, fragmento, check e fotos.

## Fora do escopo
- O desenho do mapa, que espera o estudo de versões do Codex e a escolha do usuário.
- O acabamento da Ficha e do baú, que vai para uma tarefa do Codex depois.
- A densidade da Ficha (tamanhos e respiro) também fica com o Codex. Aqui só sai o que não tem lógica.

## Decisões para o usuário
- Quem tira a loja do pé da coluna é esta tarefa: a Loja vira um botão da barra de ações, que abre a tela da loja (a mesma do celular).

## Achados
