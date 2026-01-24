import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import HomePage from "../../../support/pageObjects/HomePage";



const homePage = new HomePage();

Then("I should see the home page and posts loaded", () => {

  //script to create posts in db if needed
  // cy.task("createMultiplePosts").then((count) => {
  //   cy.log(`Created ${count} posts`);
  // });

  cy.contains("MyBlog").should("be.visible");
  cy.contains("Hi, Welcome to our blog website.").should("be.visible");
  homePage.getBlogsList().should('have.length', 10);
  homePage.getBlogsList().first().should("be.visible");
    

});
