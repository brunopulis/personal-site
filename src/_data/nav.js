// src/_data/nav.js
//
// Drives the site nav. Nothing about page order or labels is hardcoded
// in partials/nav.njk. Adding a new slash page is: create the Markdown
// file, add one entry here.

export default [
  {title: 'Home', url: '/', order: 1, icon: 'fa-house'},
  {title: 'Agora', url: '/now/', order: 2, icon: 'fa-clock'},
  {title: 'Posts', url: '/blog/', order: 3, icon: 'fa-file-lines'},
  {title: 'Sobre', url: '/about/', order: 4, icon: 'fa-user'},
  {title: 'Notas', url: '/notes/', order: 5, icon: 'fa-file-pen'},
  {title: 'Livros', url: '/bookshelf/', order: 6, icon: 'fa-book'},
  {title: 'Mídia', url: '/watching/', order: 7, icon: 'fa-video'},
  {title: 'Explorar', url: '/explore/', order: 8, icon: 'fa-eye'},
  {title: 'Pesquisar', url: '/search/', order: 9, icon: 'fa-magnifying-glass'}
];
