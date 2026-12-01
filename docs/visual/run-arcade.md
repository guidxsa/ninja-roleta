# Contrato visual: Run do Arcade

O Arcade é o piloto da identidade em chumbo, dourado e vermelho. Origem, mapa do ciclo, evento pré-luta e avisos de progressão usam placas escuras. A tabela de materiais da [Base](../visual.md) será revista depois do piloto. A luta e a roda têm contratos próprios ([Combate](combate.md) e [Roleta](componentes/roleta.md)).

## Resumo

| | |
|---|---|
| **Finalidade** | Uma sessão curta e ritmada: sortear, ver o próximo confronto, lutar, ganhar. Cada sorteio é um pequeno espetáculo |
| **Modo (Impeccable)** | *Experience* nas roletas; *Operate* no mapa do ciclo |
| **Identidade** | Uma arena de chumbo com marcas de laca, seis estações de combate e a roda no centro. O dourado marca avanço e resultado |
| **Herda da Base** | Tipografia, tokens, foco, alvos de toque, menos movimento e faixas de tela |
| **Pode quebrar** | No piloto, a placa chancela também os resultados. A arte de cena aparece só no portal redondo |
| **Código** | `prototype/roleta/` (`session.ts`, `common.ts`, `screens/`), `prototype/wheel.ts`; estilos `shinobi/arcade-piloto.css` e `shinobi/arcade-run.css` |
| **Cenários** | `roleta.origin`, `roleta.map`, `roleta.event.*`, `roleta.chest`, `roleta.relic`, `roleta.levelup`, `roleta.upgrade`, `roleta.notice`, `roleta.end`, `meta.sheet.roleta` |

**Peças que são contrato com o código**: `.rwheel`, `.rmap`, `.rb-desk`, `data-choice` das ações, o botão Girar e as classes que o `wheel.ts` consulta.

## Barra da run

A faixa fica presa no alto do mapa, do evento e dos avisos. Depois dos sorteios da origem, ela apresenta o ninja sorteado. No desktop reúne retrato, nome, nível, vida, chakra, passivas, relíquias, bolsa e **Ficha**. No celular, os ícones de passivas, relíquias e bolsa ficam abaixo dos medidores. A **Ficha** abre os detalhes em uma janela escura.

## Composição

### Arena da roda

- **Origem.** A roda ocupa o centro sobre chumbo, com o kanji 忍 e o selo em traço nas bordas. O caminho aparece junto do letreiro. Ao fim dos giros, as fatias vencedoras aparecem juntas no centro. **Re-rolar** e **Começar** vêm abaixo.
- **Evento pré-luta.** Atrás da roda há um portal redondo com a paisagem da categoria, cercado pelas seis estações. O letreiro revela o nome do evento depois do primeiro giro. Se houver outro sorteio, ele usa o mesmo centro. A descrição, a escolha de mão do jokenpô e o resultado entram no centro em seus estados correspondentes. O resultado traz as fatias vencedoras junto do efeito.
- **Composição.** Cada estado tem um foco central. A legenda acompanha a roda à direita no desktop e abaixo no celular. As ações de resultado ficam abaixo da informação. Enquanto a roda espera pelo jogador no celular, **Girar** fica preso ao pé. No PC, disco e anel crescem pela altura útil e pela largura disponível. Em monitores grandes, o limite acompanha `--ui-unit`.

### Mapa do ciclo

As seis lutas seguem em sentido horário. Cada estação traz o rótulo Genin, Chunin, Jounin ou Chefe. A vencida tem filete dourado, rosto do vilão e marca de conclusão. A atual usa laca vermelha. As seguintes têm ícone de categoria sobre chumbo. O chefe é maior. A marca de dado fica na estação, e o detalhe reúne o evento, o vilão e as recompensas conhecidas. A trilha textual continua no DOM por compatibilidade.

No desktop, a placa do próximo vilão fica no centro do portal. Ela reúne retrato, nome, elemento, vida, chakra, atributos e técnicas. A placa tem ombreiras chanfradas e cada técnica usa uma aba. Em janelas baixas, a placa rola por dentro quando o kit ocupa mais espaço. No celular, retrato e nome ficam no centro, e os atributos e as técnicas vêm abaixo do anel. A ação principal é **Seguir: evento pré-luta** antes do evento e **Lutar** depois dele. **Abandonar run** aparece em vermelho abaixo das ações. Quando o ninja tem pesos de treino, a opção de equipar ou tirar também fica nessa faixa.

### Avisos de progressão

O selo 昇 marca o nível novo e a melhoria de técnica. O título e as linhas com ícone mostram o que mudou. As opções de melhoria aparecem em cartões no centro. O selo 道 marca a abertura do ciclo, dentro do anel com as seis lutas reiniciadas. A linha do aviso informa o aumento de força dos vilões. **Continuar** fica abaixo do aviso.

### Detalhes em ramificação

Nas telas do piloto e na Ficha aberta por elas, os detalhes saem do item por um traço dourado até um cartão de chumbo. O cartão abre com mouse, toque ou foco visível. No mapa, as estações priorizam o espaço por fora do anel. Os outros itens usam o lado com mais espaço. Em telas estreitas, o cartão abre abaixo se couber antes da ação principal e pode abrir acima se faltar altura. Só um detalhe fica aberto por vez. Esc, toque fora ou um segundo toque no item fecham o detalhe. A descrição se liga ao item por `aria-describedby`. A legenda também dá acesso aos detalhes das fatias pelo teclado.

## Demais paradas do Arcade

- **Relíquia.** A barraca de festival emoldura a paisagem da categoria. A roda ocupa a esquerda no desktop. O resultado e as ações aparecem à direita. A relíquia usa cartão de papel.
- **Baú do chefe.** Três cartões de papel ocupam o centro da vista do Vale do Fim, com **Pegar** embaixo. Cada cartão mostra ícone, nome, raridade e efeito da relíquia. No celular, os cartões empilham.
- **Fim da run.** A paisagem é da categoria em que a run parou. À esquerda, o relatório em papel reúne o símbolo do clã ou o vilão que venceu, o carimbo 勝, 敗 ou 報 e os números da run. A Ficha resumida vem abaixo. À direita, a trilha mostra o que cada etapa deu. No celular, a trilha entra entre o relatório e a Ficha. A decisão de seguir para o infinito aparece acima das ações quando disponível.

## Textos

- A descrição do evento conta a cena em uma frase, sem instrução ("gire a roleta", "toque para escolher"): o que fazer está no botão e o detalhe na dica.
- O resultado diz o que mudou, curto e sem exclamação. A exclamação fica para os picos: subir de nível, o Sharingan evoluir.
