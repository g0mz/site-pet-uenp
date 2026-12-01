# site-pet-uenp

Site de divulgação do **Quintas da Ciência da UENP**, feira de popularização da ciência do PET Biologia (Campus Luiz Meneghel, Bandeirantes).

> **Aviso: o site ainda é uma prévia.** Ele serve para mostrar a proposta visual e a estrutura. **As fotos estão desatualizadas** e **as informações da última edição ainda não foram revisadas**, então nada do que aparece nele deve ser tomado como dado oficial.

Endereço da prévia: https://g0mz.github.io/site-pet-uenp/

## Para os docentes: em que pé estamos

### O que já foi feito

- **Estrutura do site**: página única com as seções Início (com o anúncio da próxima edição), O que é, Percurso (os Sítios Científicos), Edições, Quem faz e Como participar.
- **Visual**: identidade inspirada no Sítio do Picapau Amarelo, com cores vivas, fotos em estilo de figurinha, os personagens do Sítio girando em volta da logo do evento no topo da página, cabeçalho com efeito de vidro e animações ao rolar.
- **Bloco da próxima edição**: hoje mostra "Próxima edição em breve". Quando houver data, basta trocar uma linha para exibir data, local e o botão de inscrição.
- **Conteúdo inicial**: textos montados a partir do material enviado pelo PET (descrição do evento, sítios, edições, municípios e equipe).
- **Publicação automática**: toda alteração aprovada vai para o ar sozinha, após uma verificação de que a página abre corretamente.

### O que está provisório

- **Fotos**: são de edições anteriores e serão trocadas por fotos atuais.
- **Dados da última edição** (datas, número de participantes, municípios): vieram do material inicial e precisam ser conferidos pela equipe.
- **Texto de cada sítio** e o personagem associado a cada um: precisam de confirmação.

### O que falta (precisamos da ajuda de vocês)

- E-mail e Instagram oficiais do PET Biologia.
- Como uma escola agenda a visita (contato, prazo, formulário).
- Fotos atualizadas do evento, com autorização de uso de imagem.
- Revisão dos números e textos da última edição.
- Data, local e link de inscrição da próxima edição, quando forem definidos.
- Uma imagem de capa para a prévia do link no WhatsApp e no Instagram.

---

## Parte técnica

Página única feita com Vite, React, Tailwind, Lenis e GSAP.

## Rodar localmente

Precisa de Node 24 e pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:5173/site-pet-uenp/
```

## Editar o conteúdo

Todo o texto fica em `src/content/`. Não precisa mexer nos componentes.

| Arquivo | O que tem |
|---|---|
| `.env` | URL pública, nome e descrição do site (usados também nas prévias de link) |
| `src/content/next-event.ts` | Bloco do próximo evento. Troque o `status` para mudar de fase |
| `src/content/site.ts` | Contatos e como agendar a visita |
| `src/content/sitios.ts` | Paradas do percurso (Sítios Científicos) |
| `src/content/editions.ts` | Edições anteriores, local e municípios |
| `src/content/team.ts` | Coordenação, grupos e apoio |
| `src/content/fotos.ts` | Fotos e textos alternativos (arquivos em `public/fotos/`) |

### Fases do próximo evento

- `sem-data`: mostra "Próxima edição em breve"
- `em-breve`: mostra nome, data e local
- `inscricoes-abertas`: mostra também o botão de inscrição (preencha `linkInscricao`)
- `encerrado`: avisa que as inscrições terminaram

### O que ainda falta preencher

Todo conteúdo provisório está marcado com `TODO(conteúdo)`:

```bash
git grep "TODO(conteúdo)"
```

- Contatos do PET Biologia e como as escolas agendam a visita (`site.ts`)
- Confirmar o texto e o personagem padrinho de cada sítio (`sitios.ts`)
- Imagem de prévia de link `public/og.png` (1200×630) e a tag no `index.html`

## Publicação

Cada push na `main` roda lint, build e o teste de fumaça, e publica no GitHub Pages. Para trocar de domínio, mude `VITE_SITE_URL` no `.env`.
