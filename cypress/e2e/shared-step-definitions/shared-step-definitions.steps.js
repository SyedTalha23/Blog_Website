import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

Given("I am a guest user", () => {
  // this step exists for readability
});

When("I visit the home page", () => {
  cy.visit("/");
});
