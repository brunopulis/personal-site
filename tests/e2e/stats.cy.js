describe('Stats page', () => {
  beforeEach(() => {
    cy.visit('/stats/');
    cy.injectAxe();
  });

  it('loads successfully with its sections', () => {
    cy.get('main h1.p-name').should('contain.text', 'Estatísticas do site').and('be.visible');
    cy.get('.stats-nav a').should('have.length', 8);
    cy.get('.stats-section').should('have.length', 8);
  });

  it('shows the overview totals and content types', () => {
    cy.get('.stats-highlights .stats-highlight').should('have.length', 5);
    cy.get('.stats-types__link').should('have.length.at.least', 7);
    cy.get('.stats-types__link[href="/blog/"] .stats-types__count')
      .invoke('text')
      .then(text => {
        expect(Number(text)).to.be.greaterThan(0);
      });
  });

  it('renders the activity calendar and its table fallback', () => {
    cy.get('.stats-calendar__grid .stats-calendar__cell').should('have.length', 53 * 7);
    cy.get('.stats-details').first().find('summary').should('be.visible').click();
    cy.get('.stats-details').first().find('tbody tr').should('have.length.at.least', 1);
  });

  it('renders the monthly timeline and year table', () => {
    cy.get('.stats-timeline__month').should('have.length.at.least', 12);
    cy.get('.stats-timeline__years span').should('contain.text', '2026');
    cy.get('.stats-table--years tbody tr').should('have.length.at.least', 10);
    cy.get('.stats-table--years').should('contain.text', 'Teologia');
  });

  it('shows tags and library summaries', () => {
    cy.get('.stats-tags__item').should('have.length.at.least', 1);
    cy.get('#biblioteca').should('contain.text', 'Livros lidos').and('contain.text', 'Filmes e séries');
  });

  it('has no A11Y issues', () => {
    cy.checkA11y();
  });
});
