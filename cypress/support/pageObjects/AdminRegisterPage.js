class AdminRegisterPage {

  getUsernameInput() {
    return cy.get('input[name="username"]');
  }

  getPasswordInput() {
    return cy.get('input[name="password"]');
  }

  getAdminSecretInput() {
    return cy.get('input[name="adminSecret"]');
  }

  getSubmitButton() {
    return cy.get('input[type="submit"][value="Register"]');
  }

}

module.exports = AdminRegisterPage;
