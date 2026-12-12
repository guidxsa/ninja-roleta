---
objetivo: Organizar a prancha, a cena em quadros e a abertura do capítulo da História para que a imagem de cada vaga apareça inteira e em destaque, como um quadro de mangá, no celular e no desktop.
escopo: ["prototype/styles/jornada*.css", "prototype/styles/shinobi/jornada*.css", "prototype/styles/scenes.css", "prototype/jornada/scene.ts", "prototype/jornada/index.ts", "docs/visual/run-historia.md", "docs/tarefas/historia-quadros.md"]
fora: ["src/**", "tests/**", "public/img/**", "prototype/jornada/battle*", "prototype/styles/tokens.css"]
pronto: ["npm run check verde", "fotos do UI Lab (revisar-visual) de jornada.trail:prancha, jornada.trail:late, jornada.chapter, jornada.event:panels, jornada.event, jornada.passage e jornada.extra em 390, 768, 1280 e 1440, com e sem imagem nas vagas", "nenhuma imagem de teste fica no worktree"]
agente: codex
superficie: ["run-historia"]
aprovado: 2026-12-11
---

# Quadros da História prontos para receber as imagens

## Pedido
"Pelo menos organize os quadros para serem aptos a receberem as imagens. Está horrível do jeito atual da staging."

## Contexto
O PR #262 (tarefa `historia-cenas`) pôs na História os capítulos, a prancha, os quadros de abertura, as passagens e os quadros extras, com uma vaga de arte por cena (`public/img/cenas/historia/<vaga>.webp`, lista no `LEIAME.md` da pasta). A estrutura entrou com CSS mínimo. Com imagem nas vagas, o resultado no staging ficou ruim:

- **Prancha** (`jornada.trail:prancha`, `jornada.trail:late`): a coluna do meio é estreita e a prancha ocupa pouco dela. O quadro atual sai com uns 280 × 100 px, a arte cortada numa faixa e o nome por cima. Os quadros seguintes são caixas vazias grandes, com um ícone pequeno, e sobra espaço escuro embaixo. A faixa de quadros extras fica solta, sem relação com o quadro.
- **Cena em quadros** (`jornada.event:panels`, `jornada.event`, `jornada.passage`, `jornada.extra`): a arte da vaga vai para o fundo da tela inteira, escurecida, e o pergaminho cobre o centro dela. A imagem, que é o quadro da cena, quase não se vê. O "Quadro 1 de 2" e o botão ficam no meio da arte.
- **Abertura do capítulo** (`jornada.chapter`): o texto fica sobre a arte sem leitura garantida.

## Plano
1. Ler o `AGENTS.md`, o `docs/visual.md` e o `docs/visual/run-historia.md`; seguir a skill `impeccable` e a `revisar-visual`.
2. Para as fotos, copiar as imagens de teste de `C:/Users/guird/worktrees/ninja-roleta/historia-artes/original/*.png` para `public/img/cenas/historia/` como `<vaga>.webp` (1600 px de largura), rodar `npm run lab` e fotografar. **Apagar essas imagens antes de terminar**: nenhuma imagem entra nesta tarefa.
3. Ajustar o layout (abaixo), conferir sem imagem nas vagas (cai na arte do arco) e com imagem.
4. Atualizar `docs/visual/run-historia.md` (Prancha, Cena narrativa) no mesmo trabalho.

## Briefing visual
- **A imagem é o quadro.** Na cena, a arte da vaga aparece inteira, na proporção 3:2, num requadro de mangá (borda de nanquim, canto em diagonal da Base), sem nada por cima dela além de quem está em cena no canto. O texto e as opções ficam **fora** da imagem: embaixo no celular, ao lado ou embaixo no desktop, em chumbo (a Base, `docs/visual.md#materiais`), não no pergaminho de papel. O "Quadro n de t" vai junto do título, discreto.
- **Prancha como página de mangá.** A prancha ganha a largura útil da coluna do meio, que pode crescer no desktop. O quadro atual é o maior, com a arte inteira (3:2) e o nome numa faixa embaixo, fora da imagem. Os vividos são quadros menores com a arte e o nome legíveis; os próximos, quadros baixos e discretos, só com o ícone e o tipo, sem caixas grandes vazias. Medianiz (o espaço entre quadros) fina e regular, como uma página. A faixa "Ver quadro extra" fica embaixo da prancha, como parte dela.
- **Abertura do capítulo**: a arte grande e o texto num bloco de chumbo com contraste AA, sem cobrir o centro da imagem.
- **Sem imagem na vaga**, o quadro usa a arte do arco do mesmo jeito; o layout não pode depender de a vaga ter arquivo.
- Celular (390): um quadro por linha, o atual primeiro, botão preso no pé (`.sticky-cta`). Desktop (1280 e 1440): composição própria, não o celular ampliado.
- Tokens para cor, fonte e forma; cantos retos e chanfro em `::before`/`::after`; contraste AA; `prefers-reduced-motion` e o Instantâneo respeitados.

**Não mudam** (contrato com o código): `.jprancha`, `.jtrail`, `.jstop` com `done`/`here`/`next`, `.jstop-art`, `.jstop-extra`, `.jextras`, `data-choice` (inclusive `extra:<id>`, `next`, `back`, `go`), `.jchapter` e `data-chapter`, `.jopening`, `.jpanel`, `.jextra`, `.jc-lead`, `.jcene`, `.jc-frame`, `.jc-panel`, `.jc-cast`, `.jc-paper`, `.jc-foot`, `.joptions`, `.jevent`, `.jstaged`, `.jstage-bg`, `.jc-peak`, `data-arc`, `.sticky-cta`. Pode acrescentar classes e invólucros.

## Fora do escopo
Imagens (nenhuma entra), regra, dado e texto do jogo, a luta, a Campanha e o Arcade. As telas da Campanha que usam `sceneScreen`/`.jopening` não podem mudar de aparência.

## Decisões para o usuário

## Achados
