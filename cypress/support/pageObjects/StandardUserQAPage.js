class StandardUserQAPage {

  getMyQuestionsHeader() {
    return cy.contains('h3', 'My Questions');
  }

  getMyQuestionsList() {
    return cy.get('.admin-posts li');
  }

  getMyQuestionLink(questionTitle) {
    return cy.contains('a', questionTitle);
  }

  getMyAnswersHeader() {
    return cy.contains('h3', 'My Answers');
  }

  getMyAnswersList() {
    return cy.get('.admin-posts li');
  }

  getMyAnswerText(answerText) {
    return cy.contains('.comment-text', answerText);
  }

  getNoQuestionsMessage() {
    return cy.contains('p', 'You haven\'t asked any questions yet.');
  }

  getNoAnswersMessage() {
    return cy.contains('p', 'You haven\'t answered any questions yet.');
  }

}

module.exports = StandardUserQAPage;
