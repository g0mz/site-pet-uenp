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
- **Pedidos da reunião do PET**: logos da UENP e do PET no cabeçalho e no rodapé, "da UENP" no título, ODS e roteiro em cada sítio, e linha do tempo das edições com um carrossel de fotos para cada uma.
- **Publicação automática**: toda alteração aprovada vai para o ar sozinha, após uma verificação de que a página abre corretamente.

### O que está provisório

- **Fotos**: são de edições anteriores e serão trocadas por fotos atuais.
- **Dados da última edição** (datas, número de participantes, municípios): vieram do material inicial e precisam ser conferidos pela equipe.
- **Texto, roteiro e ODS de cada sítio** e o personagem associado a cada um: precisam de confirmação. Parte dos ODS foi lida nos banners das fotos; os de Biodiversidade, Adaptação e Seleção Natural e Evolução Humana são só proposta.
- **Fotos de cada edição**: a divisão entre a 1ª e a 2ª edição foi deduzida e pode estar errada.
- **Logos**: a do PET foi recortada do pôster e a da UENP tem baixa resolução.

### O que falta (precisamos da ajuda de vocês)

- E-mail e Instagram oficiais do PET Biologia.
- Como uma escola agenda a visita (contato, prazo, formulário).
- Arquivos oficiais das logos da UENP e do PET, em alta resolução.
- De que edição é cada foto.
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
| `src/content/sitios.ts` | Paradas do percurso (Sítios Científicos), com roteiro e ODS |
| `src/content/ods.ts` | Nome e cor de cada ODS |
| `src/content/logos.ts` | Logos do cabeçalho e do rodapé (arquivos em `public/logos/`) |
| `src/content/editions.ts` | Edições anteriores (datas, participantes e fotos do carrossel), local e municípios |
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
- Confirmar o texto, o roteiro, os ODS e o personagem padrinho de cada sítio (`sitios.ts`)
- Confirmar de que edição é cada foto (`editions.ts`)
- Trocar as logos pelos arquivos oficiais (`logos.ts`)
- Imagem de prévia de link `public/og.png` (1200×630) e a tag no `index.html`

## Publicação

Cada push na `main` roda lint, build e o teste de fumaça, e publica no GitHub Pages. Para trocar de domínio, mude `VITE_SITE_URL` no `.env`.
