---
objetivo: Publicar no staging a arte aprovada da apresentação do Time 7 ao lado do retrato do Kakashi.
escopo: ["docs/tarefas/historia-telhado-time7.md", "prototype/styles/shinobi/jornada-cena.css", "public/img/cenas/historia/time-7-telhado.webp", "public/img/cenas/historia/LEIAME.md", "docs/visual/run-historia.md", "changelog.d/historia-telhado-time7.md"]
fora: ["src/**", "public/img/shinobi/telhado.webp", "prototype/lab/**"]
pronto: ["WebP aprovado exibido em O Time 7 com o recorte da prévia", "npm run check verde", "PR integrado e arte disponível no staging"]
agente: codex
superficie: ["run-historia"]
aprovado: 2026-12-13
---

# Arte do Time 7 no telhado

O usuário aprovou a prévia local com Sakura, Sasuke e Naruto nos degraus da Academia durante as apresentações. A arte foi redesenhada com referência no capítulo 4 do mangá e no episódio 4 do anime.

Usar o WebP da prévia no quadro da cena `jornada.event:retrato-team7` e aplicar os recortes conferidos no celular e no desktop. O ajuste é específico de `.jmanga-scene.team-seven`.

O escopo se limita à imagem e ao seu enquadramento nessa cena. A publicação segue pelo PR para o staging.
