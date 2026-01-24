class HomePage {
  
  getBlogsList() {
    return cy.get("ul.article-ul li a[href*='/post/")
  }

}


module.exports = HomePage;
