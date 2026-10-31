# Política de Segurança

Este repositório hospeda o site pessoal [brunopulis.com](https://brunopulis.com),
gerado estaticamente com Eleventy e publicado na Vercel. Não há backend de
aplicação: o conteúdo é versionado em Git e o site é servido como HTML estático.

## Versões suportadas

O site não possui versões de software. Correções de segurança são aplicadas
sempre na branch `main` e publicadas no próximo deploy.

## Reportando uma vulnerabilidade

O canal preferencial é o mesmo do [security.txt](/.well-known/security.txt):

- **E-mail:** [brunopulis@protonmail.com](mailto:brunopulis@protonmail.com)

Use a palavra **"Security"** no assunto. Evite abrir issues públicas no GitHub
para problemas de segurança — um relatório privado permite corrigir antes de
divulgar.

Inclua, se possível:

- descrição do problema e impacto esperado;
- passos para reproduzir (URL, navegador, versão);
- qualquer detalhe que facilite a reprodução (payload, requisição, log).

Você receberá um retorno em até 7 dias. Se o problema for confirmado, a correção
é publicada no repositório e no site, e o problema é creditado no relatório
(a menos que você prefira o anonimato).

## Escopo

Reportados aqui:

- XSS, CSRF, SSRF, open redirect ou injeção em conteúdo servido pelo site;
- problemas de configuração de headers de segurança (CSP, HSTS, CORS);
- exposição de dados sensíveis (segredos, tokens, dados pessoais) no HTML
  gerado, nos feeds ou no índice de busca;
- falhas de build que permitam injetar conteúdo malicioso no site publicado.

Fora do escopo:

- issues do GitHub já públicas sem correção de segurança identificável;
- problemas em dependências sem impacto prático demonstrável;
- ataques de negação de serviço contra a infraestrutura da Vercel;
- problemas em serviços de terceiros (Tina Cloud, TMDB, webmention.io).

## Boa vizinhança

- Use apenas contas e infraestrutura que você controla;
- não faça scraping massivo nem carga automatizada no site;
- prefira reportar em vez de explorar.
