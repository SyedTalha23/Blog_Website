class AdminPostPage {

  getEditPostLink() {
    return cy.get('.admin-post-controls a.btn');
  }

  getDeletePostButton() {
    return cy.get('.admin-post-controls .btn-delete');
  }

}

module.exports = AdminPostPage;
