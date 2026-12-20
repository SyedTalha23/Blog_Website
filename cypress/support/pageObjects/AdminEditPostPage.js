class AdminEditPostPage {

  getTitleInput() {
    return cy.get('input[name="title"]');
  }

  getBodyInput() {
    return cy.get('textarea[name="body"]');
  }

  getUpdateButton() {
    return cy.get('input[type="submit"][value="Update"]');
  }

  getDeleteButton() {
    return cy.get('input[type="submit"][value="Delete"]');
  }

}

module.exports = AdminEditPostPage;
