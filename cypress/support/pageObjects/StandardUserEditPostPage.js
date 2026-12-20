class StandardUserEditPostPage {

  getTitleInput() {
    return cy.get('input[name="title"]');
  }

  getBodyInput() {
    return cy.get('textarea[name="body"]');
  }

  getUpdateButton() {
    return cy.get('input[type="submit"][value="Update"]');
  }

}

module.exports = StandardUserEditPostPage;
