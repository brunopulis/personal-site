describe('Home page', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.injectAxe();
  });

  it('loads successfully', () => {
    cy.get('.site-title').should('contain.text', 'Bruno Pulis').and('be.visible');
    cy.get('main h1.p-name').should('contain.text', 'Home').and('be.visible');
  });

  it('has working navigation', () => {
    const menuLinks = [
      'Home',
      'Agora',
      'Posts',
      'Sobre',
      'Notas',
      'Livros',
      'Mídia',
      'Explorar',
      'Pesquisar'
    ];

    cy.get('.site-nav');
    menuLinks.forEach(label => {
      cy.get('.site-nav').contains('a', label).should('be.visible');
    });
  });

  it('links to posts from navigation', () => {
    cy.get('.site-nav a[href="/blog/"]').should('be.visible');
  });

  it('links to privacy page in footer', () => {
    cy.get('footer a[href="/privacy"]').should('be.visible');
  });

  it('shows the site tagline in the header', () => {
    cy.get('.site-tagline')
      .should('contain.text', 'Engenheiro de acessibilidade e teólogo')
      .and('be.visible');
  });

  it('shows recent posts with a link to the full archive', () => {
    const maxPosts = 5;

    cy.get('.post-preview').should('have.length.at.least', 1).and('have.length.at.most', maxPosts);
    cy.get('.post-preview').each($post => {
      cy.wrap($post).within(() => {
        cy.get('time.dt-published').should('have.attr', 'datetime');
        cy.get('h2.post-title a.u-url').should('be.visible');
      });
    });
    cy.get('nav.pagination a[href="/posts/"]').should('be.visible');
  });

  it('exposes skip link to main content on focus', () => {
    cy.get('.skip-link').focus();

    cy.get('.skip-link').should('be.visible').and('have.attr', 'href', '#main-content');
  });

  it('uses the expected microformats', () => {
    cy.get('.h-feed').should('be.visible');
    cy.get('.h-feed .p-author.h-card .u-url.p-name').should('have.attr', 'href', 'https://brunopulis.com');
    cy.get('.post-preview.h-entry').should('have.length.at.least', 1);
    cy.get('.post-preview.h-entry').each($post => {
      cy.wrap($post).within(() => {
        cy.get('time.dt-published').should('have.attr', 'datetime');
        cy.get('h2.p-name.post-title a.u-url').should('have.attr', 'href');
      });
    });
  });

  it('has no A11Y issues', () => {
    cy.checkA11y();
  });
});
