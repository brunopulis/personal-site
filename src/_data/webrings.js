// src/_data/webrings.js
//
// Webrings are a fun idea from the old-web era: A loop of sites that
// link to each other via "previous"/"next" navigation, usually joined
// through a small hub site that issues the linking code. These are a
// few general-purpose ones worth knowing about. Add whichever fit your
// site's actual topic (there are many, for every niche imaginable).

export default [
  {
    name: 'a11y-webring.club',
    url: 'https://xn--sr8hvo.ws/',
    prev: 'https://a11y-webring.club/prev',
    randomSite: 'https://a11y-webring.club/random',
    next: 'https://a11y-webring.club/next',
    note: 'Esse site é membro do a11y-webring.club'
  },
  {
    name: 'IndieWeb Webring',
    note: 'Esse site participa do webring da IndieWeb.',
    url: 'https://xn--sr8hvo.ws/',
    prev: 'https://xn--sr8hvo.ws/previous',
    next: 'https://xn--sr8hvo.ws/next'
  },
  {
    name: 'Fediring',
    url: 'https://fediring.net/',
    prev: 'https://fediring.net/previous?host=brunopulis.com',
    next: 'https://fediring.net/next?host=brunopulis.com',
    note: 'A directory of 88x31 badges, not a webring itself, but the classic companion to one'
  }
];
