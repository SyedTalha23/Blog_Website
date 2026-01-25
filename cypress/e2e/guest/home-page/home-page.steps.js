import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import HomePage from "../../../support/pageObjects/HomePage";



const homePage = new HomePage();

Given("I am a guest user", () => {
  // this step exists for readability
});

When("I visit the home page", () => {
  cy.visit("/");
});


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


Given("I am on the home page", ()=>{
  cy.visit("/");
})

When("I click on a blog post", ()=>{
  homePage.getBlogsList().first().click()
})


Then("I should be redirected to the post detail page", ()=>{
  cy.url().should("include", "/post/");
})

Then("I should see the full post content", ()=>{
  cy.get(".article-title").should("be.visible").and("not.be.empty");
  cy.get(".article-body").should("be.visible").and("not.be.empty");
})

When("I click on the 'Next Page'", ()=>{
  cy.contains("Next Page").click();
})

Then("I should see second page of blog posts", ()=>{
  cy.url().should("include", "/?page=2")
  homePage.getBlogsList().first().should("be.visible").and("not.be.empty");
})