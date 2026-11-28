# Site de Bruno Pulis

Site pessoal e caderno de reflexões sobre acessibilidade, desenvolvimento web e
teologia, publicado em [brunopulis.com](https://brunopulis.com). Projeto estático
gerado com Eleventy, escrito majoritariamente em Markdown e Nunjucks, com CSS
próprio e busca local via Pagefind.

## Stack

- **Eleventy 3** com configuração ESM em `.eleventy.js`
- **Markdown + Nunjucks** para conteúdo e templates
- **CSS próprio** (sem Tailwind, sem framework e sem webfonts)
- **Pagefind** para busca estática
- **Vitest** para testes unitários e **Cypress + cypress-axe** para e2e/a11y
- **Vercel** para deploy de `_site/`

O conteúdo e a interface são em português. A direção visual está documentada em
[`docs/design.md`](./docs/design.md).

## Começando

Requer Node.js e pnpm (o projeto fixa `pnpm@12.21.0` no `package.json`).

```bash
pnpm install
cp .env.example .env
npm run dev
```

O servidor sobe em `http://localhost:8080`. Para trabalhar sem rede, defina
`SKIP_FETCH_ASSETS=1` no `.env`.

## Comandos

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Eleventy em modo serve na porta 8080 |
| `npm run build:11ty` | Build de produção do site |
| `npm run build:search` | Gera o índice Pagefind em `_site/` |
| `npm run build:setup` | Busca/configura assets remotos opcionais |
| `npm run add-book` | Cadastra um livro usando a API do TMDB |
| `npm run add-movie` | Cadastra um filme usando a API do TMDB |
| `npm test` | Suíte unitária completa (Vitest) |
| `npm run test:watch` | Vitest em modo watch |
| `npm run test:coverage` | Cobertura dos módulos de configuração |
| `npm run test:changed` | Testa apenas o que mudou em staging |
| `npm run verify` | Testes unitários + Cypress, ignorando o diff |
| `npm run test:e2e:headless` | Cypress headless contra o servidor local |
| `npm run test:e2e:chrome` | Cypress com Chrome for Testing |
| `npm run test:e2e:open` | Cypress interativo |

Os testes e2e esperam o site rodando na porta 8080. Os hooks do Husky rodam
`lint-staged` e `npm run test:changed` no commit; no push, incluem Cypress.

> **Atenção:** `npm run build` ainda referencia `build:admin`, mas esse script
> (e o TinaCMS) não existe mais neste checkout. Até o `package.json` ser
> ajustado, gere o site com `npm run build:11ty && npm run build:search`.

## Estrutura

```
src/
├── _config/        # coleções, filtros, plugins, shortcodes e eventos
├── _data/          # site.js, navegação, estatísticas, tags, webmentions
├── _includes/      # partials, head e CSS gerado (css/global.css)
├── _layouts/       # layouts Nunjucks (base, page, post, book, tags...)
├── assets/         # CSS, JS, imagens e arquivos estáticos
├── content/        # posts, notes, books, likes, poetry, watching/
├── feeds/          # RSS, Atom e JSON por tipo de conteúdo
└── pages/          # páginas do site (sobre, blog, livros, busca, etc.)

scripts/            # build setup, cadastro de livros/filmes, test gate
tests/unit/         # Vitest
tests/e2e/          # Cypress + axe
```

## Escrevendo conteúdo

Cada tipo vive em `src/content/` com front matter YAML. Exemplo de post:

```md
---
title: 'Título do post'
description: 'Um resumo curto'
pubDate: 2026-01-01
category: Pessoal
tags: [acessibilidade]
---

Texto em Markdown.
```

Notas usam `published: true` e `type: note`; livros usam `status`, `category` e
`attendedYear`; filmes e séries ficam em `watching/movies/` e
`watching/shows/`. Feeds e páginas de arquivo são gerados a partir dessas
coleções.

## Configuração

- Dados gerais, autor, navegação, tema e limites da home ficam em
  [`src/_data/site.js`](./src/_data/site.js).
- Links do menu ficam em `src/_data/nav.js`.
- Variáveis locais vão no `.env` (veja `.env.example`). `TMDB_API_KEY` é
  necessária para os scripts de cadastro; `SKIP_FETCH_ASSETS=1` desliga buscas
  remotas em CI/offline.
- Imagens são transformadas automaticamente pelo `@11ty/eleventy-img` em
  avif/webp/jpeg.
- Nunca adicione webfonts: a tipografia usa apenas fontes do sistema.

## Estilização

O CSS servido é `src/_includes/css/global.css`, minificado e injetado no `<head>`
em produção (em dev, carrega como arquivo externo). As fontes de estilo ficam em
`src/assets/css/`. A paleta e as regras de marca estão em `docs/design.md`; o
projeto não usa Tailwind nem classes utilitárias.

## Testes

- `npm test` cobre filtros, coleções, scripts e regras de taxonomia.
- `tests/unit/css-classes.test.js` impede classes de template sem definição no
  CSS, com allowlist em `tests/fixtures/legacy-classes.json`.
- `npm run test:e2e:headless` valida páginas e acessibilidade com cypress-axe.
- `npm run test:changed` é o filtro usado pelo pre-commit; caminhos sem relação
  estática com os testes caem na suíte completa.

## Deploy

A Vercel usa `vercel.json`: build com `npm run build` e saída em `_site/`. Os
headers incluem CSP e cache longo para `/assets/`. Para publicar em outro host,
basta enviar o conteúdo de `_site/`.

## Licença

AGPL-3.0-or-later, herdada do starter IndieWeb Blog Starter (ver
[`LICENSE`](./LICENSE)).
