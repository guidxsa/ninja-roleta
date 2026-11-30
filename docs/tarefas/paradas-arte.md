---
objetivo: Escurecer por igual (cerca de 35%) a arte do arco ao fundo das paradas da Jornada, para a escolha e a equipe voltarem a ser o foco, sem véu no centro.
escopo: ["prototype/styles/shinobi/jornada-run.css", "docs/visual/run-historia.md", "docs/visual/run-campanha.md", "docs/tarefas/paradas-arte.md", "changelog.d/paradas-arte.md"]
fora: ["src/**", "prototype/**/*.ts", "prototype/lab/**", "public/**", "scripts/**", "tests/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (jornada.rest, jornada.treasure, jornada.story-relic, jornada.boss-choice, jornada.event, jornada.end:story-victory) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "a arte das paradas fica mais escura por igual, sem gradiente no centro", "as cenas de evento e o fim da run não mudam"]
agente: codex
superficie: ["run-historia", "run-campanha"]
aprovado: 2026-11-30
---

# Arte das paradas escurecida por igual

## Pedido
Depois do #154, a arte do arco ao fundo do descanso e do tesouro ficou com força total e disputa a atenção com a escolha e a equipe (o painel da equipe corta o rosto da ilustração). O Claude propôs escurecer por igual, cerca de 35%, e o usuário aprovou ("Sim, escurece").

## Contexto
- `.jstaged > .jstage-bg.jstage-arc` em `prototype/styles/shinobi/jornada-run.css` (desktop, a partir de 900 × 560): o #154 tirou o `filter: brightness(.42) saturate(.85)` e o véu radial do centro; ficou só a vinheta das bordas (`shinobi/jornada-cena.css`, `.jstaged > .jstage-bg::after`).
- Guia (`docs/visual.md`, Acabamento): "nenhuma sombra no centro de uma ilustração para dar leitura a um texto". Um escurecimento igual em toda a imagem não é sombra no centro: põe o palco em segundo plano, como o cenário apagado das cenas.

## Plano
1. Em `shinobi/jornada-run.css`, na arte das paradas (`.jstaged > .jstage-bg.jstage-arc > .scene-media > :is(img, video)`): `filter: brightness(.65) saturate(.85)`, por igual. Sem gradiente no centro; a vinheta das bordas fica.
2. Confira que o enquadramento da arte não mudou (o #154 tirou também `width`, `height`, `object-fit` e `object-position` desta regra; se a arte deixou de preencher ou perdeu o foco do `SCENE_ART`, devolva essas propriedades).
3. As cenas de evento e o fim da run (`.jc-arc-art`) ficam como estão.
4. Docs: a linha das paradas em `docs/visual/run-historia.md` (e em `run-campanha.md`, se ela citar) diz que a arte fica escurecida por igual. Fragmento `changelog.d/paradas-arte.md`.

## Briefing visual (só no contrato delegado ao Codex)
- **Siga**: `docs/visual.md` e `docs/visual/run-historia.md` (Paradas e recompensas no desktop). Skill `revisar-visual`.
- **Cenários**: os do campo `pronto`. Compare o `jornada.rest` a 1440 com o de antes do #154: a ideia é um meio-termo (o antigo era `.42` com véu; agora `.65` sem véu).
- **Não mudam**: `.jstaged`, `.jstage-bg`, `.jstage-arc`, `.jc-*`, `data-*`.
- Só CSS; cor e duração por token.

## Fora do escopo
- As cenas de evento, o fim da run, a trilha e a luta.

## Decisões para o usuário
- Nenhuma: valor escolhido com o usuário.

## Achados
