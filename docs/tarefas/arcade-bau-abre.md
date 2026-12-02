---
objetivo: A relíquia da vitória do Arcade sai de um baú que se abre - o baú laqueado com o selo 封 (direção A) fechado no centro, o toque abre (fechado, abrindo, aberto), a luz ganha a cor da raridade e a relíquia sobe no medalhão; as opções de arte ficam guardadas na reserva.
escopo: ["prototype/roleta/screens/rewards.ts", "prototype/art.ts", "prototype/styles/**", "public/img/bau/**", "public/reserva/bau-opcoes/**", "docs/visual/run-arcade.md", "docs/visual.md", "docs/tarefas/arcade-bau-abre.md", "changelog.d/arcade-bau-abre.md"]
fora: ["src/**", "prototype/roleta/screens/battle.ts", "prototype/jornada/**", "prototype/lab/**", "scripts/**", "tests/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (roleta.relic, roleta.relic:jounin) em 360, 390, 768, 1024, 1280 e 1440 px, antes e depois de abrir, sem rolagem horizontal nem erro no console", "o baú abre com um toque, e só depois aparecem a relíquia e o Continuar", "a cor da luz muda com a raridade (comum, incomum, rara)", "no modo Instantâneo, a relíquia aparece direto; com reduzir movimento, as etapas trocam num esmaecer curto", "o sorteio da relíquia não muda"]
agente: claude
superficie: ["run-arcade"]
aprovado: 2026-12-02
---

# Arcade: a relíquia sai de um baú

## Pedido
"Gostaria que ao abrir as relíquias, elas viessem de um baú sendo aberto, gere a imagem com o Codex (Slay the Spire ref)." Das duas opções que o Codex gerou, o usuário escolheu a **A, baú laqueado com selo**.

## Contexto
- A relíquia da vitória aparece direto num medalhão (`relicRewardScreen` em `prototype/roleta/screens/rewards.ts`), e o sorteio é escondido (`rollRelicReward`).
- A arte A tem três quadros de 1024 × 1024 com transparência, no mesmo enquadramento: fechado (selo 封 intacto), abrindo (o selo rasga e sai uma fresta de luz) e aberto (tampa aberta, coluna de luz dourada). O Codex refez o quadro aberto com o selo rasgado.

## Plano
1. **Arte**:
   - os três quadros da A em `public/img/bau/{fechado,abrindo,aberto}.webp`, via `prototype/art.ts` (como as artes de perigo);
   - as duas direções e a folha em `public/reserva/bau-opcoes/`, com um `LEIAME.md`, fora do build.
2. **Abertura** (`relicRewardScreen`):
   - o baú fechado no centro, com o botão **Abrir o baú** (e o próprio baú tocável);
   - ao tocar: abrindo (uma batida curta) e aberto;
   - a coluna de luz ganha a cor da raridade por cima da arte: comum em ouro, incomum em verde-folha e rara em vermelho-laca, tudo por token;
   - a relíquia sobe de dentro do baú no medalhão de hoje (nome, raridade, efeito), e só então entra o **Continuar**;
   - sem relíquia para sortear (vira XP), o baú abre e mostra o XP;
   - o sorteio continua o mesmo.
3. **Movimento**:
   - Instantâneo: relíquia direto, sem baú;
   - reduzir movimento: as etapas trocam num esmaecer curto, sem a subida.
4. **Docs**: `docs/visual/run-arcade.md` (Demais paradas: relíquia) e `docs/visual.md` (vaga das artes do baú). Fragmento `changelog.d/arcade-bau-abre.md`.

## Fora do escopo
- O baú do chefe (escolha entre três relíquias).
- A relíquia na História e na Campanha.

## Decisões para o usuário
- **Agente**: Claude implementa a animação; a arte é do Codex (tarefa `arcade-bau`, sem PR próprio).
- **Rótulo do botão**: "Abrir o baú" é texto novo, que entra em `src/data/strings/`, fora deste escopo. Para não ampliar o contrato, o botão usa o texto que já existe para continuar (`S.ui.continue`) e o ícone do baú, e o rótulo próprio fica para depois, se o usuário quiser.

## Achados
