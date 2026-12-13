---
objetivo: Integrar Meu Ninja à História e preparar o primeiro lote de artes e a nova apresentação das vitórias para revisão local.
escopo: ["prototype/jornada/index.ts", "prototype/jornada/scene.ts", "prototype/jornada/teamSheet.ts", "prototype/jornada/storyVictory.ts", "prototype/lab/scenarios/jornadaRun.ts", "prototype/styles/jornada.css", "prototype/styles/components.css", "prototype/styles/profile.css", "prototype/styles/shinobi/arcade-piloto.css", "prototype/styles/shinobi/jornada-cena.css", "prototype/styles/shinobi/jornada-modos.css", "prototype/styles/shinobi/perfil-selo.css", "src/data/strings/jornada.ts", "docs/visual.md", "docs/visual/run-historia.md", "public/img/cenas/historia/LEIAME.md", "public/img/cenas/historia/mizuki.webp", "public/img/cenas/historia/irmaos-demonio.webp", "public/img/cenas/historia/ataque-casa-tazuna.webp", "public/img/cenas/retratos/LEIAME.md", "public/img/cenas/retratos/**/*.webp"]
fora: ["src/core/**", "src/state/**", "src/data/jornada/**"]
pronto: ["Uma aba Meu Ninja reúne Talentos e Moveset e devolve o jogador à mesma parada", "Abertura e ampliação preservam a arte inteira", "Artes de Mizuki, Irmãos Demônio e ataque à casa do Tazuna na trilha local", "Janelas flutuantes centralizadas em celular e desktop, com rolagem interna", "Fechos ilustrados para Mizuki e Haku e registro compacto nas demais vitórias", "Mizuki, Irmãos Demônio e Haku jogáveis do fecho à próxima parada", "Prévia jogável revisada antes do staging"]
agente: codex
superficie: ["base", "run-historia"]
aprovado: 2026-12-13
---

# Meu Ninja no modo História

Aplicar a variação C do estudo local. A prancha dá acesso à aba Meu Ninja, com os quadros de Talentos e Moveset na mesma página e acesso aos controles já existentes. A abertura de capítulo mostra a arte inteira. A ampliação ocupa o centro no desktop e a tela no celular.

O primeiro lote usa a cena de Mizuki do episódio 1, a emboscada do capítulo 10 do mangá e o ataque à casa do capítulo 23. A referência de Iruka permanece na virada do combate. A revisão começa pelo jogo local.

O ajuste de janelas vale para os componentes compartilhados. As janelas flutuantes abrem no centro, com o conteúdo rolando dentro da moldura em telas baixas. As telas de edição e leitura que ocupam a janela inteira conservam o formato de tela cheia.

As vitórias regulares da História usam uma placa com o confronto, a recuperação, os ganhos concedidos e a indicação da próxima parada. Mizuki e Haku recebem o fecho ilustrado, com um quadro inteiro e uma frase curta. A ponte vazia liga o resultado de Haku à abertura da despedida. O registro compacto usa a vitória dos Irmãos Demônio para teste. Conferir a passagem à trilha em celular e desktop, também com menos movimento.

A revisão visual aprovada reserva o quadro da despedida na neve para dentro do evento, compacta os fechos em celulares baixos e estabiliza a posição de Continuar enquanto a arte carrega.

Os retratos ilustrados em destaque nas cenas da História seguem o piloto de Zabuza e Haku. Cada retrato tem versões de 512 e 1024 px para eventos, aberturas e quadros extras. Reutilizar os originais maiores correspondentes quando disponíveis. Os ícones de ficha e combate usam os arquivos de 256 px. Apresentar a galeria do antes e do depois e os exemplos jogáveis no celular e no desktop antes do staging.

Fora do piloto ficam mudanças de mecânicas, saves, ordem das paradas e ajustes de Campanha além do componente compartilhado de janelas.
