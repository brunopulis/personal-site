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
      },
      {
        icon: 'fa-solid fa-rss',
        url: '/feeds',
        name: 'RSS'
      }
    ]
  },

  seo: {
    ogImageDefault: '/assets/og-default.png',
    // Turn this on if you want twitter:card meta tags too. Open Graph
    // covers most readers (including Mastodon/the fediverse) on its own.
    twitterCardFallback: true
  },

  nav: true, // whether nav.js entries render in the header/footer
  sidebar: true, // whether the optional <aside> (recent posts, rel=me links) renders

  homepagePostsLimit: 5,
  repoUrl: 'https://github.com/brunopulis/personal-site',

  christmasTheme: {
    enabled: false
  },

  // CSS Naked Day (https://css-naked-day.github.io/): turn this on to ship
  // pages without stylesheets, without inline styles and with a notice.
  cssNakedDay: {
    enabled: false
  },

  webmention: {
    enabled: true,
    endpoint: 'https://webmention.io/brunopulis.com/webmention',
    fetchApiBase: 'https://webmention.io/api/mentions.jf2',
    token: process.env.WEBMENTION_IO_TOKEN
  },

  feed: {
    enabled: true,
    formats: ['rss', 'json', 'xml', 'atom'] // drop whichever you don't want
  },

  fonts: {
    body: 'system-ui, -apple-system, sans-serif',
    heading: 'system-ui, -apple-system, sans-serif',
    monospace:
      "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, 'DejaVu Sans Mono', monospace"
  },

  theme: {
    light: {
      bg: '#f7f5f4',
      bgSecondary: '#e3e3e1',
      font: '#171e1e',
      primary: '#610404',
      lightGrey: '#b9bcb2',
      grey: '#565c5c',
      darkGrey: '#171e1e',
      error: '#8a1212',
      success: '#3b4a4a',
      linkVisited: '#551A8B',
      linkHover: '#3f070a'
    },
    dark: {
      bg: '#171e1e',
      bgSecondary: '#222626',
      font: '#d9d9d9',
      primary: '#ff8f7e',
      lightGrey: '#353a3a',
      grey: '#a9aead',
      darkGrey: '#d9d9d9',
      error: '#ff8f7e',
      success: '#9cc5b8',
      linkVisited: '#d6c2f0',
      linkHover: '#ffc2b5'
    }
  },

  footer_menu: [
    {
      name: 'Aviso legal',
      url: '/disclaimer',
      icon: 'fa-solid fa-triangle-exclamation'
    },
    {
      name: 'Declaração de Acessibilidade',
      url: '/accessibility',
      icon: 'fa-solid fa-universal-access'
    },
    {
      name: 'Privacidade',
      url: '/privacy',
      icon: 'fa-solid fa-fingerprint'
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
