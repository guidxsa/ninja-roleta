---
objetivo: A tela de modo da História fica menos carregada sem trocar a arte do painel. O contraste de cor da História vira regra registrada; o letreiro e a citação ganham leitura; as artes dos cards Naruto e Sasuke ficam mais calmas que o painel; o ⓘ, os pontos do carrossel e a placa do card do Naruto ficam organizados. Cada mudança traz três variantes para o usuário comparar.
escopo: ["prototype/styles/**", "docs/visual/menus.md", "docs/tarefas/historia-tela.md", "changelog.d/historia-tela.md"]
fora: ["prototype/jornada/**", "prototype/roleta/**", "prototype/modeCard.ts", "prototype/art.ts", "prototype/lab/**", "src/**", "tests/**", "scripts/**", "public/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "painel jornada com a mesma imagem e o mesmo foco de hoje", "variante A de cada item aplicada no código (a recomendada) e as variantes B e C de cada item em arquivos CSS de sobreposição em dist-lab/estudo-historia/ (fora do git), com um LEIAME de uma linha por variante", "citação e letreiro com contraste AA sobre a arte, do celular ao widescreen", "fotos do UI Lab (scripts/revisar-visual.ts) de jornada.story.pick, jornada.story.pick:saved e gate.home em 360, 390, 768, 1024, 1280, 1440 e 1920 px, com e sem movimento, sem rolagem horizontal nem erro no console", "Arcade, Campanha e Início sem regressão", "ids, data-* e classes do TS sem mudança"]
agente: codex
superficie: ["menus"]
aprovado: 2026-12-04
---

# Tela da História menos carregada (arte)

## Pedido
Depois da avaliação dos menus (PR #200), sobre a História: "Eu pessoalmente tinha escolhido ela como a primeira imagem antes de gerar todas as outras, no começo de tudo." Sobre as quatro sugestões do Claude: "Faça essas alterações e proponha possíveis soluções visuais. Assim como as outras apresentações. Me mostre."

## Contexto
- A tela é `.jstory` (cenários `jornada.story.pick` e `jornada.story.pick:saved`). O painel usa a chave `jornada` (`jornada-painel.webp`), com o Time 7 em cor de mangá, clara e saturada. As outras telas de modo são escuras e pintadas.
- A avaliação do PR #200 apontou a História como o menu mais carregado: três ilustrações cheias de detalhe (painel, card Naruto e card Sasuke) e, no card do Naruto, o título, os pontos do carrossel e o ⓘ com pesos parecidos.
- O contrato visual pede a placa no pé esquerdo (issue #201); Arcade e Campanha já seguem.
- O PR #200 (fundos dos cards) mexe nos mesmos arquivos de estilo e pode entrar antes: preserve o que ele fez se o staging mudar.

## Briefing visual
**A imagem do painel não muda** (nem arquivo, nem foco, nem corte).

1. **Regra de cor** (só documento): registrar em `docs/visual/menus.md` que a História, o modo do mangá, é a única tela de modo em cor de mangá; as outras seguem escuras e pintadas.
2. **Leitura do letreiro e da citação**, sem cobrir os personagens:
   - A: degradê de chumbo só atrás do bloco de texto, no canto esquerdo;
   - B: faixa de chumbo translúcida com a borda rasgada atrás da citação, como as placas;
   - C: só reforço do contorno e da sombra do texto, sem fundo.
3. **Cards mais calmos que o painel** (Naruto e Sasuke):
   - A: véu de chumbo do pé até o meio do card, com um pouco menos de saturação na arte;
   - B: arte em duotom (chumbo e dourado) que volta à cor no hover e no foco;
   - C: vinheta escura nas bordas, com a cor inteira no centro.
4. **Controles do card do Naruto** (ⓘ, pontos e placa):
   - A: placa no pé esquerdo, o ⓘ dentro da placa ao lado do nome e os pontos pequenos no pé direito;
   - B: placa no pé esquerdo, o ⓘ no canto superior direito e os pontos como dois traços finos sob a placa;
   - C: placa no pé esquerdo, o ⓘ e os pontos juntos numa pílula de chumbo no pé direito.
   O mesmo desenho vale para o card do Sasuke (placa, ⓘ e o selo "Em breve").

A variante A de cada item entra no código. B e C de cada item ficam em `dist-lab/estudo-historia/<item>-<b|c>.css` (por exemplo `cards-b.css`), cada uma aplicável sozinha por cima do código (seletores com especificidade suficiente), mais o `LEIAME.md`. O Claude monta as folhas de comparação com essas sobreposições; a escolha do usuário pode trocar a variante depois.

Não mudam: `data-choice`, `data-cover`, `data-history`, `aria-disabled`, `.mode-card--split`, `.mode-cover-hit`, `.game-carousel__indicators`, os botões do ⓘ (`data-*`), `.sticky-cta`, `.primary`.

## Fora do escopo
- A arte do painel e das capas, o Portão (fora a regressão), o Arcade e a Campanha.
- Texto e estrutura das telas.

## Escolha
Depois das folhas de comparação: "item 2 traga uma opção de sombreamento geral na imagem. item 3 c. item 4 b". Com as opções D (25%) e E (40%) de sombra geral: "D (25%)". No código: painel D, cards C (vinheta) e controles B (ⓘ no alto à direita, traços sob a placa).

## Achados
- `docs/ui-lab/SCREEN_INVENTORY.md:119` descreve uma coluna Progresso na História salva que a tela não tem mais (issue #202).
