# Contrato visual: Run da Campanha

Herda a [Base](../visual.md). Vale para a run da Campanha: o mapa ramificado, a trilha do estágio, a loja e as recompensas. A luta tem contrato próprio ([Combate](combate.md)), assim como a [árvore de talentos](componentes/arvore-talentos.md) e o [moveset](componentes/moveset.md). As cenas usam o componente da [História](run-historia.md#cena-narrativa).

> **A converter neste lote.** A [Base](../visual.md#materiais) agora é chumbo, com o papel só nos objetos do mundo. Aqui, a carta do mapa continua papel (é objeto); o que ainda é papel como interface: o título do estágio, a dica ninja e a loja. Na conversão, a Campanha ganha a forma do losango de carta. Até a tarefa desta superfície, este contrato descreve a tela como ela está, e o que diz papel aqui vale só para ela.

## Resumo

| | |
|---|---|
| **Finalidade** | Planejar a rota e a build: ver para onde ir, o que se ganha e o que vem pela frente |
| **Modo (Impeccable)** | *Operate* (decisão com informação à vista) |
| **Identidade** | A carta do mapa em papel com relevo, rosa dos ventos e nós em forma de carimbo; verde e linhas de trilha |
| **Herda da Base** | Materiais (a carta do mapa é papel, como objeto do mundo, e fica; HUD e build são chumbo), peças comuns das runs, faixas de tela, "quanto menos rolagem, melhor" |
| **Pode quebrar** | A carta do mapa usa cor fixa de objeto do mundo (`--map-art`) |
| **Código** | `prototype/jornada/index.ts` (trilha, mapa, paradas), `prototype/jornada/branchScenery.ts`, `prototype/jornada/relics.ts`; estilos `jornada.css`, `jornada-cards.css`, `shinobi/mapa-arvore.css` |
| **Cenários** | `jornada.map`, `jornada.trail`, `jornada.shop`, `jornada.boss-choice`, `jornada.relic-reveal`, `jornada.path.reveal*`, `jornada.end` |

**Peças que são contrato com o código**: os nós do mapa e seus botões (`data-choice`), os painéis minimizáveis e o botão de recolher.

## Trilha e mapa

A tela cabe na janela no desktop, e só a trilha, a carta e as colunas rolam por dentro. Vale também para a trilha da História.

- **Topo do centro**: o **título do estágio** ("Estágio n/t", o nome em letreiro e, no mapa, "Escolha o próximo destino"), com o ciclo, o caminho e o botão **Abandonar** em cor de perigo, como o Desistir da luta.
- **Notebook**: a build e o que vem, empilhados ao lado.
- **Widescreen**: a **build** à esquerda (HUD e a loja, que começa minimizada na primeira visita; o botão Loja some), a trilha ou a carta no centro e **o que vem** à direita. Na trilha, a próxima parada com os inimigos, as seguintes e o Seguir; no mapa, o chefe, os caminhos abertos e o card **Sua run**, com a dica de jogo. Os painéis laterais são minimizáveis ([Base](../visual.md#cartões-e-peças-comuns-das-runs)).
- **Celular**: título, HUD, o chefe (no mapa), a trilha ou a carta e a legenda, nessa ordem. Vida, chakra e ryō ficam à vista, com um botão para expandir a ficha.

## Carta do mapa

- Papel com relevo por região (`--map-art`), rosa dos ventos e nós em forma de carimbo. A carta tem margem interna: nenhum símbolo toca a borda. A **legenda** fica embaixo dela.
- A carta estica até a coluna (nós em % de um campo interno com margem) e só rola abaixo de 48px por linha no desktop; no celular, 74px por linha.
- Os botões abaixo da carta correspondem aos nós acessíveis. Quando dois destinos têm o mesmo tipo, o número de rota liga cada botão ao seu nó.
- O nó ativo se marca com anel e sombra dura, sem brilho.

## Paradas

Descanso, tesouro e escolha da relíquia do chefe seguem o [palco das paradas da História](run-historia.md#cena-narrativa) no desktop, com a arte do estágio da Campanha escurecida por igual.

## Em aberto

- A revelação da classe (`jornada.path.reveal*`) e a escolha da relíquia do chefe (`jornada.boss-choice`) não têm regra visual escrita além das peças comuns.
- Os estágios `g1`, `g2` e `g3` ainda usam imagens provisórias ([Vagas de ilustração](../visual.md#vagas-de-ilustração)).
