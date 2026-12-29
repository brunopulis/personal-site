describe('Blog page', () => {
  beforeEach(() => {
    cy.visit('/blog/');
    cy.injectAxe();
  });

  it('loads successfully', () => {
    cy.get('main h1.p-name').should('contain.text', 'Arquivo').and('be.visible');
  });

  it('shows the archive lede', () => {
    cy.get('.e-content > p')
      .first()
      .should('contain.text', 'posts, primeiro os mais recentes')
      .and('be.visible');
  });

  it('shows the total number of published posts', () => {
    cy.get('.e-content > p')
      .first()
      .invoke('text')
      .then(texto => {
        const esperado = Number(texto.match(/Todos os (\d+) posts/)[1]);
        cy.get('.post-list > li.h-entry').should('have.length', esperado);
      });
  });

  it('links to the blog RSS feed from the feeds page', () => {
    cy.visit('/feeds/');
    cy.get('a[href="/feeds/blog/rss.xml"]').should('be.visible');
  });

  it('marks the archive as the current nav item', () => {
    cy.get('.site-nav a[aria-current="page"]').should('contain.text', 'Artigos').and('be.visible');
  });

  it('groups posts by month', () => {
    cy.get('.archive-month').should('have.length.at.least', 1);
    cy.get('.archive-month').each($mes => {
      cy.wrap($mes).within(() => {
        cy.get('h2.archive-month-heading').should('be.visible');
        cy.get('.post-list > li.h-entry').should('have.length.at.least', 1);
      });
    });
  });

  it('renders each post entry with date, title and link', () => {
    cy.get('.post-list > li.h-entry').should('have.length.at.least', 1);
    cy.get('.post-list > li.h-entry').each($entry => {
      cy.wrap($entry).within(() => {
        cy.get('time.dt-published').should('have.attr', 'datetime');
        cy.get('a.u-url.p-name.post-title-archive')
          .should('be.visible')
          .invoke('attr', 'href')
          .should('match', /^\/blog\//);
      });
    });
  });

  it('uses the expected microformats', () => {
    cy.get('.h-feed').should('be.visible');
    cy.get('.h-feed').within(() => {
      cy.get('.h-entry').should('have.length.at.least', 1);
      cy.get('time.dt-published').should('have.length.at.least', 1);
      cy.get('a.u-url.p-name').should('have.length.at.least', 1);
    });
  });

  it('has no A11Y issues', () => {
    cy.checkA11y();
  });
});
