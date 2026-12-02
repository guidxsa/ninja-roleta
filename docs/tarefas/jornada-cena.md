---
objetivo: Cena de evento e fim da run da História e da Campanha mais claros - arte do arco ao fundo, opções do evento como tiras de papel com filete, relatório do fim mais legível e a arte do telhado do Time 7 sem emendas.
escopo: ["prototype/jornada/scene.ts", "prototype/jornada/index.ts", "prototype/styles/jornada-scene.css", "prototype/styles/scenes.css", "prototype/styles/shinobi/jornada-run.css", "prototype/styles/shinobi/jornada-cena.css", "prototype/styles/index.css", "public/img/shinobi/telhado.png", "docs/visual/run-historia.md", "docs/visual/run-campanha.md", "docs/visual.md", "docs/tarefas/jornada-cena.md", "changelog.d/jornada-cena.md"]
fora: ["src/**", "prototype/roleta/**", "prototype/lab/**", "scripts/**", "tests/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (jornada.event, jornada.event:first, jornada.event:minigame, jornada.end:story-victory, jornada.end:story-defeat, jornada.end:path-victory, jornada.end:path-victory-expert, jornada.end:infinite) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "o texto do pergaminho segue com contraste AA sobre a arte", "o caminho percorrido segue com o nome de cada parada na dica e para o leitor de tela", "telhado.png sem sol duplicado nem painéis colados, no mesmo estilo e enquadramento"]
agente: codex
superficie: ["run-historia", "run-campanha"]
aprovado: 2026-11-30
---

# Cena de evento e fim da run da História e da Campanha

## Pedido
Continuação do levantamento das telas da run (depois do #149). O usuário escolheu: fundo com a arte do arco, opções do evento com filete, relatório do fim mais legível e a correção da arte do telhado, tudo pelo Codex ("estou com acesso ao codex novamente. use ele para fazer a correção da arte do telhado e as outras coisas").

## Contexto
- Contratos visuais: `docs/visual/run-historia.md` (Cena narrativa, Paradas e recompensas no desktop) e `docs/visual.md` (Fim da run como relatório de missão).
- O #149 pôs a arte do arco (`arcMedia`) ao fundo das paradas com `stageBg` em `prototype/jornada/index.ts` (`.jstage-bg.jstage-arc` em `.jstaged`, apagada com `brightness(.42)` e vinheta). A cena de evento e o fim da run ainda usam o cenário desenhado do local (`.jc-panel.jscene.scene-<place>`); no fim da Campanha o fundo fica azul vazio.

## Plano
1. **Fundo com a arte do arco** (desktop e tablet; no celular, o quadro do alto da cena):
   - `sceneScreen` (`prototype/jornada/scene.ts`) aceita a arte do arco (opcional) e a põe no `.jc-panel` quando o local não tem arte própria. Local com arte própria (o telhado do Time 7, `scene-*` com imagem) fica como está.
   - Quem chama passa a arte: `eventStop` e `endScreen` em `prototype/jornada/index.ts`, com `arcMedia(stageId(run, data))`, como o `stageBg`.
   - Mesma leitura das paradas: arte apagada e vinheta atrás do pergaminho; o texto continua legível (AA).
2. **Opções do evento comum** (`.jc-foot` das cenas com `data-choice`): tiras de papel com o filete vermelho, como no Time 7 e no descanso (#149). A escolhida segue com o carimbo; nada de instrução no botão.
3. **Relatório do fim** (`.jreport`):
   - Selos do caminho percorrido (`.jreport-path li`) de ~18px para ~26px no desktop, com a mesma grade; no celular, o tamanho que couber sem rolagem horizontal.
   - O retrato do herói (`.jc-cast`) encosta no pergaminho em vez de ficar solto no canto de baixo.
   - Celular: os botões do rodapé (Voltar ao início, Próximo ciclo) ficam fixos embaixo (`sticky`), porque o relatório passa da dobra.
4. **Arte do telhado** (`public/img/shinobi/telhado.png`): refazer sem o sol duplicado e sem os três painéis colados, com o mesmo estilo (pintura de cenário em tons de pôr do sol, vinheta escura nas bordas), a mesma proporção e o símbolo da Folha no prédio à esquerda, onde o foco do `SCENE_ART` já aponta. Se o sandbox não deixar gerar a imagem, dizer no resumo e seguir com o resto.
5. **Docs**: `docs/visual/run-historia.md` (Cena narrativa: fundo do evento; fim), `docs/visual/run-campanha.md` se mudar algo próprio dela, `docs/visual.md` (Fim da run como relatório de missão) e o fragmento `changelog.d/jornada-cena.md`.

## Briefing visual (só no contrato delegado ao Codex)
- **Siga**: `docs/visual.md` (Base) e `docs/visual/run-historia.md`. Use o Impeccable e a skill `revisar-visual`.
- **Cenários para conferir**: os do campo `pronto`, mais `jornada.rest` e `jornada.treasure` para ver que o fundo das paradas não mudou.
- **O que melhorar e por quê**:
  - evento comum no desktop: hoje a silhueta desenhada da vila deixa a tela vazia e diferente das paradas, que já mostram a arte do arco;
  - opções do evento comum: faixas bege sem hierarquia, diferentes das tiras do Time 7 e do descanso;
  - fim da run: selos do caminho pequenos demais para ler, retrato solto longe do pergaminho e, no celular, o botão de sair abaixo da dobra;
  - telhado.png: emendas visíveis, sobretudo no celular.
- **Não mudam** (contrato com o código): `.jstaged`, `.jstage-bg`, `.jc-peak`, `.jcene`, `.jc-frame`, `.jc-panel`, `.jc-side`, `.jc-paper`, `.jc-foot`, `.jc-cast`, `.jreport*`, `data-arc`, todos os `data-choice`, `.btn.primary`. Classe nova pode entrar; as existentes não saem nem mudam de nome.
- Cor, fonte e duração só por token; cantos e chanfro em `::before`/`::after`.

## Fora do escopo
- A trilha, o mapa, as paradas e a loja (#149).
- O combate.
- O Arcade.
- A revelação da classe e a escolha da relíquia do chefe.

## Decisões para o usuário
- **Agente:** o Codex faz tudo, inclusive o TS das telas (`scene.ts` e `index.ts`), por pedido do usuário. O `check:escopo` vai avisar da área do Claude; é esperado.

## Achados
