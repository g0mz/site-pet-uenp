# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Objetivo do site

Site de divulgação de um evento (organizado pelo PET/UENP). Conteúdo previsto:

- edições anteriores do evento
- detalhes do evento e como ele funciona
- pessoas (equipe)
- como se inscrever
- contato
- um espaço de destaque para anunciar o próximo evento quando for marcado. Esse bloco muda com frequência, então o conteúdo dele deve ser fácil de editar sem mexer na estrutura da página.

## Fonte do conteúdo

Todo texto e decisão visual se baseia em `material/` (versionado no repositório, que é público):
- `material/originais/`: arquivos que o usuário enviou, intocados.
- `material/*.md`: conversões em Markdown, que são a referência de leitura. Fotos extraídas ficam em `material/imagens/`, com índice descritivo no `.md` do evento.

O evento é o **Quintas da Ciência da UENP**, feira de popularização da ciência do PET Biologia (campus Luiz Meneghel, Bandeirantes), com estações chamadas "Sítios Científicos" e inspiradas no Sítio do Picapau Amarelo. Não invente fatos que não estejam no material. Se faltar algo, pergunte.

## Direção de design (decidida pelo usuário)

- Visual com muito movimento: scroll suave com **Lenis**, animações de scroll com **GSAP** (ScrollTrigger) e objetos 3D.
- Preferência por componentes prontos de bibliotecas em vez de escrever tudo do zero.
- O usuário vai usar skills de design (por exemplo `frontend-design` e `ui-ux-pro-max`) para guiar o visual. Consulte-as antes de montar telas.

## Stack escolhido

Vite + React + TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), shadcn/ui (Aceternity/Magic UI para efeitos), Lenis (`lenis/react`), GSAP com ScrollTrigger (`@gsap/react`, hook `useGSAP`) (three.js saiu em 2026-11-24, junto com a cena 3D da hero). Gerenciador: **pnpm**, Node 24 (fixado em `.nvmrc` e `engines`).

Next.js com Turbopack foi considerado e descartado em favor da simplicidade do Vite. Como o site é uma SPA, título, descrição e tags Open Graph (prévia de link no WhatsApp e no Instagram) vão escritos direto no `index.html`, porque os robôs não executam o JavaScript.

## Decisões de arquitetura (sessão de 2026-11-20)

**Páginas e conteúdo**
- Página única com seções em âncoras (hero/próximo evento, sobre, como funciona, edições anteriores, equipe, inscrição, contato). Sem router. Edições anteriores abrem em modal/drawer a partir de cards. Router só entra se uma edição precisar de página própria.
- Conteúdo em arquivos TS tipados em `src/content/` (`next-event.ts`, `editions.ts`, `team.ts`, `site.ts`). Se pessoas sem conhecimento de código passarem a editar, migrar para JSON/Markdown sem mexer nos componentes.
- `next-event.ts` exporta um objeto com `status: "sem-data" | "em-breve" | "inscricoes-abertas" | "encerrado"`, `nome`, `edicao`, `data?`, `local?`, `linkInscricao?` e `descricao`. O bloco reage ao `status` ("sem-data" mostra "Próxima edição em breve"; o botão de inscrição só aparece em "inscricoes-abertas").
- Inscrição: link externo (Google Forms, Even3, Sympla...) guardado no conteúdo. Sem formulário próprio, para não exigir backend nem lidar com LGPD.
- Contato: só links (`mailto`, Instagram, WhatsApp), sem formulário.
- Conteúdo provisório marcado com `// TODO(conteúdo):`. O README lista o que falta preencher.
- Idioma: só pt-BR. Tema único (sem alternância claro/escuro). Sem analytics por enquanto. Se entrar, usar algo sem cookie (GoatCounter ou Cloudflare Web Analytics).

**Estrutura de pastas**
```
src/
  content/      next-event.ts, editions.ts, team.ts, site.ts
  sections/     Hero, About, HowItWorks, Editions, Team, Signup, Contact
  components/   ui/ (shadcn + Aceternity/Magic UI) e compartilhados
  motion/       SmoothScroll.tsx (Lenis + ScrollTrigger), useReducedMotion
  App.tsx, main.tsx, index.css
```
Sem pastas genéricas de hooks/utils antes de precisar.

**Movimento e 3D**
- Um único `<ReactLenis root>` no topo, com `autoRaf: false`, o `gsap.ticker` dirigindo o Lenis e `ScrollTrigger.update` a cada scroll. Cada seção anima com `useGSAP` no próprio escopo.
- Com `prefers-reduced-motion`: Lenis desligado, animações GSAP reduzidas a fade simples e cena 3D estática.
- 3D: substituído em 2026-11-24 pela órbita de personagens em 2D (ver "Arquitetura"). Com reduced-motion, a turma fica parada na órbita.
- Componentes Aceternity/Magic UI adicionados sob demanda pelo registry do shadcn, nunca antecipados.
- Fontes auto-hospedadas via `@fontsource-variable/*`, sem Google Fonts. Inter de placeholder até a etapa de design.

**Qualidade e testes**
- ESLint + `tsc` + build no CI, mais um teste de fumaça com Playwright (a página carrega e o bloco do próximo evento aparece). Sem suíte unitária.
- A regra ECC de TDD com 80% de cobertura (`.claude/rules/ecc/common/testing.md`) **não vale neste projeto**.

**Deploy e git**
- GitHub Pages via GitHub Actions a cada push na `main`. URL inicial `g0mz.github.io/site-pet-uenp`. Domínio e `base` do Vite ficam numa única constante/variável de ambiente (usada também nas URLs absolutas do OG). Ativar o Pages (Settings → Pages → Source: GitHub Actions) é com o usuário.
- Commits direto na `main`, um por etapa, com push.

**Escopo e ordem**
1. Fundação: scaffold, dependências, providers de movimento, seções em esqueleto com placeholders, CI, deploy e CLAUDE.md com os comandos.
2. Design: visual guiado pelas skills `frontend-design`/`ui-ux-pro-max`, em etapa separada.

## Estado do projeto

Fundação (etapa 1) e design (etapa 2) prontos. Faltam do material: contatos do PET Biologia, como escolas agendam a visita, o texto final de cada sítio e `public/og.png` (procure `TODO(conteúdo)`).

Ajustes feitos na fundação em relação às decisões:
- Lint com **oxlint** (o padrão atual do template Vite), não ESLint. Mesmo papel no CI.
- Fonte placeholder **Geist** (veio com o preset Nova do shadcn), não Inter.
- Nome e descrição do site ficam no `.env` (`VITE_SITE_NAME`, `VITE_SITE_DESCRIPTION`), ao lado de `VITE_SITE_URL`, porque o `index.html` (via `%VITE_*%`) e `src/content/site.ts` usam os mesmos valores.
- `pnpm dlx shadcn` falha com pnpm 11. Use `npx shadcn@latest add <item>`.

## Comandos

```bash
pnpm dev                 # servidor local em http://localhost:5173/site-pet-uenp/
pnpm build               # tsc -b + vite build + build SSR + pré-render (saída em dist/)
pnpm lint                # oxlint
pnpm typecheck           # tsc -b
pnpm test:e2e            # Playwright contra o build (sobe vite preview na porta 4173)
pnpm test:e2e -g "nome"  # roda um teste isolado pelo título
```

O CI (`.github/workflows/ci.yml`) roda lint, build e e2e em todo push e PR. Na `main`, publica no GitHub Pages.

## Arquitetura

**Performance (auditoria de 2026-11-24).** Medido no build com o Chrome DevTools, celular simulado (CPU 4× mais lenta, 4G lento): LCP de 3,2 s para 1,0–1,2 s, CLS 0, Lighthouse 100 em acessibilidade, boas práticas e SEO. O que sustenta isso, e não deve ser desfeito sem medir:
- Pré-render: `src/entry-server.tsx` + `scripts/prerender.mjs` colocam o HTML da página no `dist/index.html` e embutem o CSS (sem pedido que bloqueia a pintura). `main.tsx` hidrata (`hydrateRoot`). Todo componente precisa renderizar igual no servidor e no primeiro render do cliente: nada de `window`/`navigator` no render (use efeito), e `useSyncExternalStore` com valor de servidor.
- O texto da hero não tem animação de entrada (é o LCP). A turma nasce invisível e o JS a revela ao posicioná-la.
- `vite.config.ts` pré-carrega as fontes críticas (Bricolage latin, Atkinson 400/700).
- Imagens com `srcSet`/`sizes`: fotos têm `-m.webp` (metade), personagens `-p.webp` (400 px de altura), logo `logo-quintas-p.webp` (440 px). As grandes ficam para telas retina.
- A galeria (Vaul) é um pedaço separado do JS (`GaleriaCompleta.tsx`), baixado ao passar o mouse no botão.
- Vidro: mapas de refração calculados num Web Worker (`mapas.worker.ts`) com cache por tamanho; os itens do cabeçalho só ligam o filtro no hover/foco (`ativo`).
- O Lenis roda primeiro no ticker do GSAP (`gsap.ticker.add(..., false, true)`) para ler o scroll antes dos efeitos escreverem estilos.
- Efeitos de scroll devem ser reversíveis (fazem na descida, desfazem na subida): `scrub` ou `toggleActions` com `reverse`, nunca `once`.

- `src/App.tsx`: cabeçalho fixo (marca, links e botão "Participar"), `<SmoothScroll>` em volta de tudo e as seções em ordem: Hero, O que é (`About`), Percurso (`HowItWorks`), Edições, Quem faz (`Team`), Como participar (`Signup`).
- `src/content/`: `site.ts`, `next-event.ts`, `sitios.ts` (paradas do percurso), `editions.ts`, `team.ts` (coordenação e grupos) e `fotos.ts` (fotos em `public/fotos/*.webp`, sempre com `BASE_URL`).
- `src/motion/`: `gsap.ts` registra ScrollTrigger e `useGSAP` uma vez e exporta `MOVIMENTO` (a media query `prefers-reduced-motion: no-preference`). `SmoothScroll.tsx` liga o Lenis ao ticker do GSAP. `useReducedMotion.ts`.
- Cada seção tem o próprio efeito de scroll, com `useGSAP` no escopo dela e dentro de `gsap.matchMedia().add(MOVIMENTO, ...)`. Com reduced-motion a página fica parada.
- `src/components/Section.tsx`: casca de seção (âncora, título, largura) que aceita `ref` para o efeito da seção.
- `src/sections/NextEventBlock.tsx`: bloco que reage ao `status` do próximo evento, usado no Hero e em "Como participar". Tem `data-testid="proximo-evento"`, que o teste de fumaça usa.
- Hero "Órbita do Sítio" (`src/sections/Hero.tsx`, 2026-11-24): os sete personagens da logo (`src/content/personagens.ts`, imagens em `public/personagens/*.webp`) giram numa elipse inclinada em volta da logo do evento (`public/logo-quintas.webp`). O tracejado e o pé de cada personagem saem do mesmo cálculo, então ninguém sai da linha; o movimento é só `transform` 3D escrito direto no estilo (com `left/top` tremia). No desktop o scroll prende a hero: a turma acelera, a órbita abre um pouco e a logo dá exatamente uma volta (só o miolo gira; borda e sombra ficam num círculo parado). No celular não prende. Fundo em `HeroCeu.tsx`: degradê da noite para o dia, estrelas, duas constelações, planeta, lua e estrela cadente, tudo em traço mínimo. A cena 3D (three.js) foi removida.
- Logos da UENP e do PET no cabeçalho (escolha do usuário em 2026-12-29, contra uma versão na hero): pílula branca à esquerda da cápsula. Somem onde não cabem: de 768 a 1023 px e, no celular, depois da hero. O nome "Quintas da Ciência" também some abaixo de 360 px e de 768 a 1023 px (fica só a logo do evento).
- Vidro líquido (estilo iOS 26) só em barras e botões: `src/components/glass/LiquidGlass.tsx`, uma camada que vai dentro de um elemento `relative isolate` de fundo transparente. Usado no cabeçalho (`src/components/Cabecalho.tsx`, cápsula flutuante fixa que troca o texto para branco sobre a hero e tinta depois dela), no "Participar", no "Ver todas as fotos" e no "Fazer inscrição". No motor Chrome é refração de verdade: filtro SVG no `backdrop-filter` com mapa de deslocamento calculado em `mapas.ts` (bisel convexo + lei de Snell), aberração cromática (R, G e B desviados diferente) e reflexo especular. Safari e Firefox não aceitam SVG no `backdrop-filter`; neles entra uma imitação em CSS (anel de lente na borda, fio vermelho/azul e reflexo), não o vidro fosco, por escolha do usuário. Em dev, `?sem-refracao` na URL mostra essa versão no Chrome. O `expo-glass-effect` foi descartado: é só iOS nativo e na web vira uma `View` comum.
- Personagens: arte do desenho animado de 2012 (Globo/Mixer), escolhida pelo usuário mesmo com direitos autorais. Origem de cada imagem em `material/personagens/README.md`. Dona Benta e Tia Nastácia só existem em baixa resolução e aparecem menores (`menor: true`).

## Design implementado: "feira de figurinhas" (frontend-design, 2026-11-21)

Escolhida entre três direções (livro pop-up, expedição na mata e feira de figurinhas). A amonite foi descartada.

- Paleta em `src/index.css`: céu `#3aa6e8`, céu-claro `#e3f3fc`, grama `#2fae5b`, pena `#ffcf33`, crista `#e8423f`, lilás `#8b7cf6`, tinta `#14213d` e papel `#fff`. Classes Tailwind `bg-ceu`, `text-tinta` etc. Texto corrido sempre em tinta; branco só sobre tinta, porque céu, grama e crista não dão contraste.
- Tipografia: Bricolage Grotesque (títulos, peso 800) e Atkinson Hyperlegible (corpo, 18 px).
- Linguagem visual: fotos como figurinhas (classe `.figurinha`: borda branca grossa, canto arredondado, sombra dura sem desfoque) e cartões levemente tortos com borda tinta.
- Efeito por seção (pedido do usuário, no lugar da regra do destaque único):
  - Hero: título em duas linhas com contorno e sombra tinta; a turma do Sítio gira em volta da logo (ver "Hero Órbita do Sítio" acima).
  - O que é: uma lupa passeia pela foto e amplia o que está embaixo (variáveis CSS `--lx`/`--ly` animadas pelo GSAP).
  - Percurso: cartões dos sítios (com roteiro e selos dos ODS) grudam (`sticky`) e se empilham; o de baixo encolhe e entorta. Só em telas de 1280×710 para cima, onde o cartão mais alto cabe (constante `GRUDAR` e a variante do `li` precisam ser iguais); nas menores é lista normal.
  - Edições: linha do tempo; a linha tracejada se desenha com o scroll (clip-path, scrub), contagem com NumberFlow e um carrossel por edição (`CarrosselFotos.tsx`, scroll-snap nativo, sem biblioteca).
  - Quem faz: os selos caem e quicam (`bounce.out`, uma vez).
  - Como participar: a onda no topo da faixa amarela vira do avesso (GSAP interpola o `d` do path).
- Camadas de componentes: **Fundações** shadcn (`button`, `drawer`) sobre Radix; **Especialistas** Vaul (galeria) e NumberFlow (contagem). Sem componente de design de terceiros: o Timeline da Aceternity e a dependência `motion` saíram.

## ECC (Everything Claude Code) instalado só neste projeto

Instalado com `ecc-universal@2.2.3`, perfil `minimal`, alvo `claude-project` e `--no-hooks`:

- Tudo fica em `.claude/` (skills, agentes, comandos, rules). O estado da instalação está em `.claude/ecc/install-state.json`.
- **Nenhum hook foi registrado** (o `.claude/settings.json` não tem entrada de hooks). Não habilite hooks sem o usuário pedir.
- É uma instalação manual por projeto. Não instale também o plugin `ecc@ecc`, porque isso duplica skills e comandos.
- Gerenciar a instalação (rodar no diretório do projeto): `npx ecc-universal@2.2.3 doctor --target claude-project`, `... list-installed` e `... uninstall --dry-run`.
- Em `.claude/rules/ecc/` ficam só `common`, `typescript`, `react` e `web`. As demais já foram apagadas.
