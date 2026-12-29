describe('Navigation', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('navigates to Artigos', () => {
    cy.get('.site-nav a[href="/blog/"]').click();
    cy.url().should('include', '/blog/');
    cy.get('main h1').should('contain.text', 'Arquivo').and('be.visible');
  });

  it('navigates to Notas', () => {
    cy.contains('a', 'Notas').click();
    cy.url().should('include', '/notes/');
    cy.contains('h1', 'Notas').should('be.visible');
  });

  it('navigates to Privacidade', () => {
    cy.get('footer a[href="/privacy"]').click();
    cy.url().should('include', '/privacy');
    cy.get('main h1').should('contain.text', 'Privacidade').and('be.visible');
  });
});
