# Contrato visual: Run do Arcade

Herda a [Base](../visual.md). Vale do sorteio da origem ao fim da run do Arcade. A luta tem contrato próprio ([Combate](combate.md)), e a roda também ([Roleta](componentes/roleta.md)).

## Resumo

| | |
|---|---|
| **Finalidade** | Uma sessão curta e ritmada: sortear, ver o próximo confronto, lutar, ganhar. Cada sorteio é um pequeno espetáculo |
| **Modo (Impeccable)** | *Experience* nas roletas; *Operate* no mapa do ciclo |
| **Identidade** | A barraca aberta do festival emoldura a vista noturna da categoria (genin, chunin, jounin, chefe). A roda é de madeira pintada e latão |
| **Herda da Base** | Materiais (o resultado do evento e o fim da run são papel; o HUD é laca), tipografia, tokens, faixas de tela |
| **Pode quebrar** | A roda e a barraca usam cor fixa de objeto do mundo |
| **Código** | `prototype/roleta/` (`session.ts`, `screens/`), `prototype/wheel.ts`, `prototype/wheelLabel.ts`; estilos `wheel.css`, `campaign.css`, `shinobi/sorteios.css`, `shinobi/arcade-run.css` |
| **Cenários** | `roleta.origin`, `roleta.map`, `roleta.event.*`, `roleta.chest`, `roleta.relic`, `roleta.levelup`, `roleta.upgrade`, `roleta.notice`, `roleta.end`, `meta.sheet.roleta` |

**Peças que são contrato com o código**: `.rwheel`, `.rmap`, `.rb-desk`, `data-choice` das ações, o botão Girar e as classes que o `wheel.ts` consulta.

## Composição

O palco comum é a barraca aberta do festival. A [paisagem noturna](../visual.md#vagas-de-ilustração) ocupa a tela inteira entre a navegação e o rodapé. A cortina com lanternas emoldura o alto, os pilares correm pelas laterais e o balcão fecha a base. No celular, a arte se dissolve por igual num tom de noite, atrás da pilha de conteúdo. Letreiros, resultados e dados têm suporte de papel ou laca para preservar o contraste sobre qualquer cena.

- **Sorteio da origem**. No desktop, a roda fica à esquerda e a legenda com **Girar** fica à direita. Ao terminar, a Ficha resumida com **Re-rolar** e **Começar** ocupa a direita. No celular, a vista da vila antecede a Ficha. O botão Ficha da barra aparece após as roletas. Na barraca de linhagem, os emblemas aparecem na roda e na legenda. Tocar no emblema da legenda destaca a fatia.
- **Evento pré-luta**. O letreiro passa a mostrar o nome que saiu. No desktop, a roda fica no alto da coluna esquerda e a folha com descrição, resultado e ações fica à direita. A roda conserva sua posição entre sorteios. O jokenpô usa mãos grandes no lugar da roda.
- **Recompensa, melhoria, nível e aviso**. A roda, a escolha ou o carimbo ocupa a esquerda. O resultado e as ações entram à direita. A relíquia aparece num cartão de papel, com acesso à Ficha e à próxima parada.
- **Mapa do ciclo** (`.rmap`), em três colunas no desktop. A **Ficha resumida** fica à esquerda e pode ser recolhida no widescreen. A trilha ocupa o meio. O retrato grande do vilão, sua placa e as ações ocupam a direita. O botão principal é "Seguir: evento pré-luta" até o evento acontecer, e depois "Lutar". Embaixo, **Abandonar run** em cor de perigo.
- **Trilha** (celular e desktop): cada etapa tem duas linhas, o evento pré-luta (ícone do dado; depois de acontecer, o nome) e o confronto (marco, rosto, categoria e vilão, com o nome em destaque). Os rótulos "Evento" e "Confronto" saem da vista, porque o ícone já diz o tipo, e ficam para o leitor de tela. A etapa vencida expande e mostra o que deu (XP, status, nível, itens, relíquia do baú).
- **Baú do chefe**. Três cartões de papel ocupam o centro da vista para o Vale do Fim, com **Pegar** embaixo. Cada cartão mostra o ícone, o nome, a raridade e o efeito da relíquia. No celular, os cartões empilham.
- **Fim da run**. A paisagem é a da categoria em que a run parou. À esquerda, o relatório em papel reúne o símbolo do clã ou o vilão que venceu, o carimbo 勝, 敗 ou 報 e os números da run. A Ficha resumida vem abaixo. À direita, a trilha mostra o que cada etapa deu. Quando o Ninja Experiente pode seguir para o infinito, a decisão aparece acima das ações. No celular, a trilha vem entre o relatório e a Ficha.

## Ficha resumida

A origem, o mapa e o fim usam a mesma ficha em papel. Ela traz o retrato, o nome, a afinidade, o caminho e o nível do ninja, HP, chakra, XP, atributos, a passiva com o nível do último marco alcançado e o nome e ícone de cada técnica-chave. Os detalhes das passivas e técnicas abrem na dica. No celular, o mapa recolhe os atributos para dar prioridade ao próximo confronto. O botão **Ficha** abre o Registro completo.

## Textos

- A descrição do evento conta a cena em uma frase, sem instrução ("gire a roleta", "toque para escolher"): o que fazer está no botão e o detalhe na dica.
- O resultado diz o que mudou, curto e sem exclamação. A exclamação fica para os picos: subir de nível, o Sharingan evoluir.
