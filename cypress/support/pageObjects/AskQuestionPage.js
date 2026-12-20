class AskQuestionPage {

  getQuestionTitleInput() {
    return cy.get('input[name="title"]');
  }

  getPostQuestionButton() {
    return cy.get('.qa-ask-form button[type="submit"]');
  }

  getCancelLink() {
    return cy.get('a.qa-cancel-link');
  }

}

module.exports = AskQuestionPage;
