class StandardUserRegisterPage {

  getUsernameInput() {
    return cy.get('input[name="username"]');
  }

  getPasswordInput() {
    return cy.get('input[name="password"]');
  }

  getSubmitButton() {
    return cy.get('input[type="submit"][value="Register"]');
  }

}

module.exports = StandardUserRegisterPage;