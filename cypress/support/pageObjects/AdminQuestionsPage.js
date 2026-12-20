class AdminQuestionsPage {

  getAskQuestionButton() {
    return cy.get('a.btn.qa-ask-btn');
  }

  getQuestionList() {
    return cy.get('.qa-list-section .article-ul li');
  }

  getQuestionLink(questionTitle) {
    return cy.contains('a', questionTitle);
  }

  getNoQuestionsMessage() {
    return cy.contains('.no-results', 'No questions yet');
  }

}

module.exports = AdminQuestionsPage;
