class PostPage {

  getUpvoteButton() {
    return cy.get('.vote-form input[value="upvote"]').closest('form').find('button');
  }

  getDownvoteButton() {
    return cy.get('.vote-form input[value="downvote"]').closest('form').find('button');
  }

  getUpvoteCount() {
    return cy.get('.vote-form input[value="upvote"]').closest('form').find('.vote-count');
  }

  getDownvoteCount() {
    return cy.get('.vote-form input[value="downvote"]').closest('form').find('.vote-count');
  }

  getCommentTextarea() {
    return cy.get('textarea[name="comment"]');
  }

  getPostCommentButton() {
    return cy.get('.comment-form button[type="submit"]');
  }

  getEditPostLink() {
    return cy.get('.admin-post-controls a.btn');
  }

  getCommentEditToggle() {
    return cy.get('.comment-edit-toggle');
  }

  getCommentEditForm() {
    return cy.get('.comment-edit-form');
  }

  getCommentSaveButton() {
    return cy.get('.comment-edit-form button[type="submit"]');
  }

  getCommentDeleteButton() {
    return cy.get('.comment-delete-form button[type="submit"]');
  }

  getCommentList() {
    return cy.get('.comments-list .comment-item');
  }

  getCommentText(commentText) {
    return cy.contains('.comment-text', commentText);
  }

  getCommentPageHeader() {
    return cy.contains('h2', 'My Comments');
  }

  getCommentInProfile(commentText) {
    return cy.contains('.comment-text', commentText);
  }

}

module.exports = PostPage;
