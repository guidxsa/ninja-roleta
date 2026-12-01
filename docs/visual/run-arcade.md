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

No desktop, o Arcade tem composição própria e cabe na janela (`prototype/styles/roleta-desk.css`). No celular, as telas seguem a pilha: a roda, a legenda e as ações. No mapa do celular, os atributos e a passiva saem da vista (ficam na Ficha), para a próxima luta aparecer mais cedo.

- **Sorteio da origem**: a roda no centro, sobre a arte `roleta`. Com os resultados, a roda sai e entram as opções centradas: a Ficha à esquerda; à direita, o caminho escolhido no lobby numa faixa de grafite, o **Re-rolar** e o **Começar**. O botão Ficha da barra só aparece depois das roletas, para não entregar a classe. Na barraca de linhagem, os emblemas aparecem na roda e na legenda, junto do nome e da chance, e tocar no emblema da legenda destaca a fatia.
- **Outras telas de roleta** (evento, recompensa, nível, melhoria, aviso: `.rwheel`): a roda sozinha no centro, sobre a arte da categoria, sem a Ficha. Durante as roletas, o nome do evento fica como etiqueta no alto do palco. O letreiro da tela de evento diz "Evento pré-luta" enquanto a roda gira e passa a dizer o nome do evento quando ele sai. No evento, quando o resultado sai, a roda vai para a esquerda e o resultado e as mudanças ficam num cartão de papel à direita, sem escurecer o palco, com **Ficha** (abre a janela) e a ação. Nas outras telas de roleta, o resultado continua num popup sobre o palco. Nas telas com carimbo grande e sem roda (aviso, nível, melhoria), o carimbo fica no palco à esquerda e o card à direita, sem escurecer. O jokenpô do evento usa mãos grandes no palco. Na vitória, a relíquia sorteada ganha um cartão junto da roda, com acesso à Ficha e à próxima parada.
- **Mapa do ciclo** (`.rmap`), em duas colunas no desktop:
  - à esquerda, a **Ficha resumida**: só o painel de ficha e atributos, no papel da janela da Ficha. Relíquias e bolsa, técnicas e passivas ficam no botão Ficha da barra;
  - à direita, o título, a trilha e a cena da categoria com o **vilão em destaque**, maior e no centro da cena;
  - o botão principal é "Seguir: evento pré-luta" até o evento acontecer, e depois "Lutar". Embaixo, **Abandonar run** em cor de perigo.
- **Trilha** (celular e desktop): cada etapa tem duas linhas, o evento pré-luta (ícone do dado; depois de acontecer, o nome) e o confronto (marco, rosto, categoria e vilão, com o nome em destaque). Os rótulos "Evento" e "Confronto" saem da vista, porque o ícone já diz o tipo, e ficam para o leitor de tela. A etapa vencida expande e mostra o que deu (XP, status, nível, itens, relíquia do baú).
- **Fim da run**: à esquerda, um pergaminho com o símbolo do clã (ou o vilão que venceu), o carimbo 勝, 敗 ou 報, o título em letreiro vermelho e os números, e embaixo a Ficha resumida; à direita, a trilha com o que cada etapa deu. Quando o Ninja Experiente pode seguir para o infinito, uma faixa de grafite apresenta a decisão logo acima das ações; no celular, ela vem depois da trilha e da Ficha.

## Textos

- A descrição do evento conta a cena em uma frase, sem instrução ("gire a roleta", "toque para escolher"): o que fazer está no botão e o detalhe na dica.
- O resultado diz o que mudou, curto e sem exclamação. A exclamação fica para os picos: subir de nível, o Sharingan evoluir.

## Em aberto

- As vagas de arte do Arcade (`roleta`, `roleta-genin`, `roleta-chunin`, `roleta-jounin`, `roleta-chefe`) estão vazias e usam o cenário desenhado ([Vagas de ilustração](../visual.md#vagas-de-ilustração)).
