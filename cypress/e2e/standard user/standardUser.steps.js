import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import StandardUserRegisterPage from "../../../support/pageObjects/StandardUserRegisterPage";
import StandardUserLoginPage from "../../../support/pageObjects/StandardUserLoginPage";

const standardUserRegisterPage = new StandardUserRegisterPage();
const standardUserLoginPage = new StandardUserLoginPage();

Given("I am on the standard user registration page", () => {
  cy.visit("/standardUserRegister");
});

When("I register with a username and password", () => {
  const randomUsername = `testuser${Math.floor(Math.random() * 999999)}`.slice(0, 19);

  cy.fixture("standardUserCredentials").then((user) => {
    const password = user.standarduser1.password;

    cy.intercept("POST", "/standardUserRegister").as("registerRequest");
    standardUserRegisterPage.getUsernameInput().clear().type(randomUsername);
    standardUserRegisterPage.getPasswordInput().clear().type(password);
    standardUserRegisterPage.getSubmitButton().click();

    cy.wait("@registerRequest")
      .its("response.statusCode")
      .should("eq", 200);

    cy.wrap({ username: randomUsername, password }).as("registeredUser");
  });
});

Then("I should see registration success", () => {
  cy.contains("Registration Successful!").should("be.visible");
  cy.contains("Your account has been created successfully.").should("be.visible");
  cy.get("@registeredUser").then((registeredUser) => {
    cy.writeFile(
      "cypress/fixtures/standardUserCredentials.json",
      {
        standarduser1: {
          username: registeredUser.username,
          password: registeredUser.password
        }
      }
    );
  });
});

Given("I am on the standard user login page", () => {
  cy.visit("/standardUser");
});

When("I log in with credentials from fixture", () => {
  cy.fixture("standardUserCredentials").then((user) => {
    const username = user.standarduser1.username;
    const password = user.standarduser1.password;

    if (!username) {
      throw new Error("Fixture username is empty. Run the registration scenario first to populate the fixture.");
    }

    cy.intercept("POST", "/standardUser").as("loginRequest");
    standardUserLoginPage.getUsernameInput().clear().type(username);
    standardUserLoginPage.getPasswordInput().clear().type(password);
    standardUserLoginPage.getSubmitButton().click();

    cy.wait("@loginRequest")
      .its("response.statusCode")
      .should("eq", 302);
  });
});

Then("I should be redirected to the home page", () => {
  cy.url().should("eq", "http://localhost:5000/");
});

Then("I should be logged in as a standard user", () => {
  cy.getCookie("token").should("exist");
  cy.contains("MyBlog").should("be.visible");
});