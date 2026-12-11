---
objetivo: Mostrar Prodígio, Hyuuga e Uchiha na mesma árvore circular do Comum, usando os talentos atuais da Campanha.
escopo: ["prototype/jornada/rootTree.ts", "prototype/jornada/rootTreeScreen.ts", "prototype/jornada/talentTree.ts", "prototype/jornada/theme.ts", "prototype/styles/jornada-tree.css", "prototype/lab/scenarios/jornadaRun.ts", "src/data/strings/jornada.ts", "tests/rootTree*.test.ts", "docs/visual/componentes/arvore-talentos.md", "docs/ui-lab/SCREEN_INVENTORY.md"]
fora: ["src/core/**", "src/state/**", "src/data/jornada/**", "docs/jornada/talentos.md"]
pronto: ["três classes da Campanha usam a mesma tela circular e seus recortes de ramo", "todo talento existente é acessível e usa seus dados e requisitos reais", "ramos do Hyuuga preservam a exclusão entre as casas", "Comum e História preservam seus fluxos nesta entrega", "npm run check, UI Lab e compra em run existente verificados"]
agente: codex
superficie: ["componentes/arvore-talentos"]
aprovado: 2026-12-06
---

# Árvores das classes da Campanha

## Pedido

Aplicar o padrão da árvore do Comum às demais classes, com identidade própria. A Campanha vem antes da História. O conteúdo dos talentos fica para uma atualização dedicada.

O usuário autorizou o Codex a implementar esta entrega após a sessão do Claude Code expirar.

## Implementação

- Reusar a tela do Comum com os nós e as ligações reais de Prodígio, Hyuuga e Uchiha. O desenho das posições interpreta os níveis existentes da classe. Os talentos e requisitos vêm dos mesmos dados usados para liberar, aprender, subir de nível e salvar.
- Mostrar o brasão no centro quando a classe não tem um talento central. Combinações e assinaturas existentes entram em anéis internos e no recorte dos ramos correspondentes. Rótulos descrevem esses talentos pelos tipos que têm hoje. A árvore do Comum segue com seu centro funcional.
- Oferecer mapa inteiro, recorte, legenda, rota sugerida e ficha no mesmo lugar em todas as classes da Campanha. O recorte dá acesso aos nós que ficam compactos no mapa do celular. A rota só deve sugerir um caminho com requisitos alcançáveis.
- Apresentar as duas casas do Hyuuga como alternativas espelhadas. Aproveitar os temas e brasões existentes de cada classe e os ícones de ramos aprovados nas prévias. A cor do estado de um selo conserva o mesmo significado em todas as árvores.

## Verificação

Conferir a seleção, o aprendizado, os níveis, a volta ao mapa e a legenda com dados reais. Conferir os ramos alternativos do Hyuuga, os talentos que compartilham o mesmo par de ramos e uma run com talentos já aprendidos. Revisar no UI Lab em celular, desktop e 4K, com movimento reduzido. Rodar `npm run check`.

## Próxima etapa

A História recebe a tela compartilhada depois da Campanha. Os marcos narrativos que concedem talentos continuam gerenciados pela História.
