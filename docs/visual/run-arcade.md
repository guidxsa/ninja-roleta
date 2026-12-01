# Contrato visual: Run do Arcade

Herda a [Base](../visual.md). Vale do sorteio da origem ao fim da run do Arcade. A luta tem contrato próprio ([Combate](combate.md)), e a roda também ([Roleta](componentes/roleta.md)).

## Resumo

| | |
|---|---|
| **Finalidade** | Uma sessão curta e ritmada: sortear, ver o próximo confronto, lutar, ganhar. Cada sorteio é um pequeno espetáculo |
| **Modo (Impeccable)** | *Experience* nas roletas; *Operate* no mapa do ciclo |
| **Identidade** | A barraca de festival da roda no centro; a categoria da luta (genin, chunin, jounin, chefe) como cenário; ameixa e dourado |
| **Herda da Base** | Materiais (o resultado do evento e o fim da run são papel; o HUD é laca), tipografia, tokens, faixas de tela |
| **Pode quebrar** | A roda e a barraca usam cor fixa de objeto do mundo |
| **Código** | `prototype/roleta/` (`session.ts`, `screens/`), `prototype/wheel.ts`, `prototype/wheelLabel.ts`; estilos `wheel.css`, `campaign.css`, `roleta-desk.css`, `shinobi/sorteios.css`, `shinobi/arcade-run.css` |
| **Cenários** | `roleta.origin`, `roleta.map`, `roleta.event.*`, `roleta.chest`, `roleta.relic`, `roleta.levelup`, `roleta.upgrade`, `roleta.notice`, `roleta.end`, `meta.sheet.roleta` |

**Peças que são contrato com o código**: `.rwheel`, `.rmap`, `.rb-desk`, `data-choice` das ações, o botão Girar e as classes que o `wheel.ts` consulta.

## Composição

O palco comum é a barraca do festival. A cortina, as lanternas, os pilares e o balcão emolduram a vila à noite na origem e a [paisagem noturna da categoria](../visual.md#vagas-de-ilustração) nas outras telas. No desktop, o palco ocupa sua própria célula ao lado dos resultados e das escolhas. No celular, a moldura baixa fica no alto e o conteúdo segue em pilha.

- **Sorteio da origem**. No desktop, após o resultado, a última roda fica à esquerda e a Ficha resumida com **Re-rolar** e **Começar** à direita. No celular, a vista da vila antecede a Ficha. O botão Ficha da barra aparece após as roletas. Na barraca de linhagem, os emblemas aparecem na roda e na legenda. Tocar no emblema da legenda destaca a fatia.
- **Evento pré-luta**. O letreiro passa a mostrar o nome que saiu. Junto da roda, uma folha traz a descrição breve e depois o resultado e as mudanças, seguidos pelas ações. A roda conserva sua posição entre sorteios. O jokenpô usa mãos grandes no palco.
- **Recompensa, melhoria, nível e aviso**. O palco mostra a roda, a escolha ou o carimbo. Na revelação da relíquia, a recompensa aparece num cartão de papel ao lado da roda, com acesso à Ficha e à próxima parada.
- **Mapa do ciclo** (`.rmap`), em duas colunas no desktop:
  - à esquerda, a **Ficha resumida** em papel, minimizável no widescreen;
  - à direita, o título, a trilha e a cena da categoria com o **vilão em destaque**, maior e no centro da cena;
  - o botão principal é "Seguir: evento pré-luta" até o evento acontecer, e depois "Lutar". Embaixo, **Abandonar run** em cor de perigo.
- **Trilha** (celular e desktop): cada etapa tem duas linhas, o evento pré-luta (ícone do dado; depois de acontecer, o nome) e o confronto (marco, rosto, categoria e vilão, com o nome em destaque). Os rótulos "Evento" e "Confronto" saem da vista, porque o ícone já diz o tipo, e ficam para o leitor de tela. A etapa vencida expande e mostra o que deu (XP, status, nível, itens, relíquia do baú).
- **Baú do chefe**. O Vale do Fim aparece na barraca. Cada opção de papel mostra o ícone, o nome, a raridade e o efeito da relíquia. A dica mantém os detalhes e o botão confirma a escolha.
- **Fim da run**. À esquerda, a barraca enquadra o símbolo do clã ou o vilão que venceu, com o carimbo 勝, 敗 ou 報. O título, os números da run e a Ficha resumida vêm abaixo. À direita, a trilha mostra o que cada etapa deu. Quando o Ninja Experiente pode seguir para o infinito, a decisão aparece em grafite acima das ações. No celular, a faixa vem depois da trilha e da Ficha.

## Ficha resumida

A origem, o mapa e o fim usam a mesma ficha em papel. Ela traz o retrato, o nome, a afinidade, o caminho e o nível do ninja, HP, chakra, XP, atributos, a passiva com o nível do último marco alcançado e o nome e ícone de cada técnica-chave. Os detalhes das passivas e técnicas abrem na dica. No celular, o mapa recolhe os atributos para dar prioridade ao próximo confronto. O botão **Ficha** abre o Registro completo.

## Textos

- A descrição do evento conta a cena em uma frase, sem instrução ("gire a roleta", "toque para escolher"): o que fazer está no botão e o detalhe na dica.
- O resultado diz o que mudou, curto e sem exclamação. A exclamação fica para os picos: subir de nível, o Sharingan evoluir.
