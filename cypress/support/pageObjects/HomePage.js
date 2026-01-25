class HomePage {

  getBlogsList() {
    return cy.get("ul.article-ul li a[href*='/post/']");
  }

  getNextPageButton() {
    return cy.contains("Next Page");
  }

  getSearchButton() {
    return cy.get("button.searchBtn");
  }

  getSearchInput() {
    return cy.get("#searchInput");
  }

  getSearchSubmitButton() {
    return cy.get("body > div.searchBar.open > div > form > button");
  }

  getAboutButton() {
    return cy.get('a[href="/about"]');
  }

  getContactButton() {
    return cy.get('a[href="/contact"]');
  }

}

module.exports = HomePage;
