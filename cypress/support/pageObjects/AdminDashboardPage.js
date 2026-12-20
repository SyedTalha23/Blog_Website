class AdminDashboardPage {

  getAddNewButton() {
    return cy.get('a.button[href="/adminAddPost"]');
  }

  getPostList() {
    return cy.get('.admin-posts li');
  }

  getPostTitleLink(postTitle) {
    return cy.contains('a', postTitle);
  }

  getEditButton(postId) {
    return cy.get(`a.btn[href="/editPost/${postId}"]`);
  }

  getDeleteButton() {
    return cy.get('input[type="submit"][value="Delete"]');
  }

  getNoPostsMessage() {
    return cy.contains('li', "You haven't created any posts yet.");
  }

}

module.exports = AdminDashboardPage;
