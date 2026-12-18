export default {
  title: 'Bruno Pulis',
  description: 'Engenheiro de acessibilidade e teólogo',
  url: 'https://brunopulis.com', // no trailing slash
  language: 'pt-br',

  // IndieWeb author h-card. Used in the footer, /about, and post bylines.
  // See https://indieweb.org/h-card
  author: {
    name: 'Bruno Pulis',
    url: 'https://brunopulis.com',
    photo: '/assets/images/pulis-8bits.png',
    email: 'brunopulis@protonmail.com',
    bio: 'Engenheiro de acessibilidade, focado em experiências inclusivas, teólogo, pensador e minimalista digital.',
    // rel="me" links. Used to verify your identity across sites (e.g. for
    // IndieAuth) and rendered in <head> and the footer h-card.
    relMe: [
      {
        icon: 'fa-brands fa-linkedin',
        url: 'https://linkedin.com/in/pulis',
        name: 'LinkedIn'
      },
      {
        icon: 'fa-brands fa-github',
        url: 'https://github.com/brunopulis',
        name: 'Github'
      },
      {
        icon: 'fa-brands fa-youtube',
        url: 'https://youtube.com/c/BrunoPulis',
        name: 'Youtube'
      },
      {
        icon: 'fa-brands fa-mastodon',
        url: 'https://mastodon.social/@brunopulis',
        name: 'Mastodon'
      },
      {
        icon: 'fa-brands fa-bluesky',
        url: 'https://bsky.app/profile/brunopulis.com',
        name: 'Bluesky'
      }
    ]
  },

  seo: {
    ogImageDefault: '/assets/images/og-default.png',
    // Turn this on if you want twitter:card meta tags too. Open Graph
    // covers most readers (including Mastodon/the fediverse) on its own.
    twitterCardFallback: false
  },

  nav: true, // whether nav.js entries render in the header/footer
  sidebar: true, // whether the optional <aside> (recent posts, rel=me links) renders

  homepagePostsLimit: 5,
  repoUrl: 'https://github.com/brunopulis/personal-site',

  christmasTheme: {
    enabled: true
  },

  // The dismissible intro banner shown on the homepage (see
  // partials/hero.njk). Meant to explain the starter to a first-time
  // visitor. Edit or disable it once your own site's copy replaces it.
  // Dismissing it is remembered in localStorage (progressive enhancement:
  // with JS off, it always shows, and there's no dismiss button).
  hero: {
    enabled: false,
    title: 'Welcome to the IndieWeb 11ty Starter',
    body: "This is a minimal Eleventy starter for getting into the IndieWeb: microformats, webmentions, RSS, and build-time search, with no client-side JavaScript. Replace this hero and the rest of src/_data/site.js with your own once you're ready.",
    features:
      'IndieWeb microformats (h-card/h-entry) · sending &amp; receiving webmentions · RSS + JSON feeds · build-time search via Pagefind · CSS-only dark mode · no client-side JavaScript.',
    ctaText: 'Read the README',
    ctaUrl: 'https://github.com/brunopulis/personal-site#readme'
  },

  webmention: {
    enabled: true,
    endpoint: 'https://webmention.io/brunopulis.com/webmention',
    fetchApiBase: 'https://webmention.io/api/mentions.jf2',
    token: process.env.WEBMENTION_IO_TOKEN
  },

  feed: {
    enabled: true,
    formats: ['rss', 'json'] // drop whichever you don't want
  },

  fonts: {
    body: 'system-ui, -apple-system, sans-serif',
    heading: 'system-ui, -apple-system, sans-serif',
    monospace:
      "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, 'DejaVu Sans Mono', monospace"
  },

  theme: {
    light: {
      bg: '#f5f5f5',
      bgSecondary: '#e3e3e1',
      font: '#171e1e',
      primary: '#610404',
      lightGrey: '#b9bcb2',
      grey: '#565c5c',
      darkGrey: '#171e1e',
      error: '#8a1212',
      success: '#3b4a4a',
      linkVisited: '#551A8B',
      linkHover: '#610404'
    },
    dark: {
      bg: '#18181b',
      bgSecondary: '#27272a',
      font: '#f4f4f5',
      primary: '#6d8cf0',
      lightGrey: '#3f3f46',
      grey: '#52525b',
      darkGrey: '#a1a1aa',
      error: '#f87171',
      success: '#4ade80',
      linkVisited: '#a68df0',
      linkHover: '#93b4ff'
    }
  },

  footer_menu: [
    {
      name: 'Declaração de acessibilidade',
      url: '/accessibility'
    },
    {
      name: 'Aviso Legal',
      url: '/disclaimer'
    },
    {
      name: 'Privacidade',
      url: '/privacy'
    }
  ],
  license: {
    name: 'AGPL-3.0-ou-próximo',
    url: 'https://www.gnu.org/licenses/agpl-3.0.html'
  },

  donate: {
    enabled: true,
    kofi: 'brunopulis',
    paypal: '7YBCWD8WYY4ZA',
    github: 'brunopulis',
    message:
      'Se você valoriza meus textos, considere apoiar meu trabalho. Cada contribuição me ajuda a continuar criando conteúdo relevante.'
  },
  analytics: {
    enabled: true,
    provider: 'umami',
    domain: 'https://brunopulis.com',
    siteId: '88ff3bbf-61c5-4303-bea2-f0da4f5dbb53'
  },

  credits: {
    madeBy: 'Brennan Kenneth Brown',
    madeByUrl: 'https://brennan.day',
    project: 'Berry House',
    projectUrl: 'https://berryhouse.ca'
  }
};

// const author = {
//   name: 'Bruno Pulis',
//   description: 'Compartilhando pensamentos e conversas longe do ruído das redes sociais.',
//   url: 'https://brunopulis.com',
//   author: 'Bruno Pulis',
//   email: 'brunopulis@protonmail.com',
//   photo: '/assets/images/pulis-8bits.png',
//   newsletter: {
//     enabled: true,
//     provider: 'substack',
//     action: 'https://brunopulis.substack.com',
//     title: 'Assine minha newsletter',
//     description: 'Receba atualizações direto no seu e-mail. Sem spam, apenas conteúdo significativo.'
//   },
//   donate: {
//     enabled: true,
//     kofi: 'brunopulis',
//     paypal: '7YBCWD8WYY4ZA',
//     github: 'brunopulis',
//     message:
//       'Se você valoriza meus textos, considere apoiar meu trabalho. Cada contribuição me ajuda a continuar criando conteúdo relevante.'
//   },
//   analytics: {
//     enabled: true,
//     provider: 'umami',
//     domain: 'https://brunopulis.com',
//     siteId: '88ff3bbf-61c5-4303-bea2-f0da4f5dbb53'
//   },
//   webmentions: {
//     enabled: true,
//     domain: 'https://brunopulis.com'
//   },
//   webring: {
//     enabled: false,
//     url: 'https://indieweb.org/webring'
//   },
//   lighthouse: {
//     enabled: false,
//     url: 'https://pagespeed.web.dev/'
//   },
//   indieweb: {
//     h_card: true,
//     rel_me: true,
//     microformats: true
//   }
// };
