class QuestionDetailPage {

  getQuestionTitle() {
    return cy.get('h1.article-title');
  }

  getAskedByText() {
    return cy.get('.article-meta');
  }

  getEditQuestionToggle() {
    return cy.get('.question-edit-toggle');
  }

  getEditQuestionForm() {
    return cy.get('.question-edit-form');
  }

  getEditQuestionTitleInput() {
    return cy.get('.question-edit-form input[name="title"]');
  }

  getSaveQuestionButton() {
    return cy.get('.question-edit-form button[type="submit"]');
  }

  getDeleteQuestionButton() {
    return cy.get('.question-actions .comment-delete-form button[type="submit"]');
  }

  getAnswerTextarea() {
    return cy.get('.answer-form textarea[name="answer"]');
  }

  getPostAnswerButton() {
    return cy.get('.answer-form button[type="submit"]');
  }

  getAnswerList() {
    return cy.get('.answers-list .answer-item');
  }

  getAnswerText(answerText) {
    return cy.contains('.answer-text', answerText);
  }

  getAnswerEditToggle() {
    return cy.get('.answer-edit-toggle');
  }

  getAnswerEditForm() {
    return cy.get('.answer-edit-form');
  }

  getAnswerEditInput() {
    return cy.get('.answer-edit-form textarea[name="answer"]');
  }

  getSaveAnswerButton() {
    return cy.get('.answer-edit-form button[type="submit"]');
  }

  getDeleteAnswerButton() {
    return cy.get('.answer-item .comment-delete-form button[type="submit"]');
  }

}

module.exports = QuestionDetailPage;
