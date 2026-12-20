class StandardUserDashboardPage {

  getAddNewButton() {
    return cy.get('a.button[href="/standardUserAddPost"]');
  }

  getPostList() {
    return cy.get('.admin-posts li');
  }

  getPostTitleLink(postTitle) {
    return cy.contains('a', postTitle);
  }

  getEditButtonFromDashboard(postId) {
    return cy.get(`a.btn[href="/user/editPost/${postId}"]`);
  }

  getDisabledEditButton() {
    return cy.get('a.btn[style*="pointer-events: none"]');
  }

}

module.exports = StandardUserDashboardPage;
