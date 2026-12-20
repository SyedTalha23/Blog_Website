class AdminAddPostPage {

  getTitleInput() {
    return cy.get('input[name="title"]');
  }

  getBodyInput() {
    return cy.get('textarea[name="body"]');
  }

  getAddButton() {
    return cy.get('input[type="submit"][value="Add"]');
  }

}

module.exports = AdminAddPostPage;
