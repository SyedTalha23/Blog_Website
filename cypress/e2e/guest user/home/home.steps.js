import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import HomePage from "../../../support/pageObjects/HomePage";

const homePage = new HomePage();

Given("I am a guest user", () => {});

When("I visit the home page", () => {
  cy.visit("/");
});

Then("I should see the home page and posts loaded", () => {
  cy.contains("MyBlog").should("be.visible");
  cy.contains("Hi, Welcome to our blog website.").should("be.visible");
  homePage.getBlogsList().should("have.length", 10);
  homePage.getBlogsList().first().should("be.visible");
});

Given("I am on the home page", () => {
  cy.visit("/");
});

When("I click on a blog post", () => {
  homePage.getBlogsList().first().click();
});

Then("I should be redirected to the post detail page", () => {
  cy.url().should("include", "/post/");
});

Then("I should see the full post content", () => {
  cy.get(".article-title").should("be.visible").and("not.be.empty");
  cy.get(".article-body").should("be.visible").and("not.be.empty");
});

When("I click on the {string}", (linkName) => {
  if (linkName === 'Next Page') {
    homePage.getNextPageButton().click();
  } else if (linkName === 'About') {
    homePage.getAboutButton().click();
  } else if (linkName === 'Contact') {
    homePage.getContactButton().click();
  }
});

Then("I should see second page of blog posts", () => {
  cy.url().should("include", "/?page=2");
  homePage.getBlogsList().first().should("be.visible").and("not.be.empty");
});

Then("I should see About page of blog website with proper information", () => {
  cy.get("body > div.container > main > h1").should("contain","About");
  cy.get("body > div.container > main > div > h2").should("contain","Welcome to our blog website");
  cy.get("body > div.container > main > div").should("contain","our mission is to inspire, inform, and empower our readers through high-quality content that sparks curiosity, fosters learning, and promotes meaningful dialogue. Whether you're a seasoned professional, a curious learner, or someone looking for inspiration, we strive to provide content that resonates with you and adds value to your life.");
});

Then("I should see Contact page of blog website with proper information", () => {
  cy.get("body > div.container > main > main > section").should("contain","Get in Touch");
  cy.get("body > div.container > main > header").should("contain","Contact Us");
});

When("I search for a post with keyword {string}", (keyword) => {
  homePage.getSearchButton().click();
  homePage.getSearchInput().clear().type(keyword);
  homePage.getSearchSubmitButton().click();
});

Then("I should see posts related to {string}", (keyword) => {
  cy.url().should("include", "search");
  cy.get("body > div.container > main > section > ul")
    .contains(new RegExp(keyword, 'i'))
    .should("be.visible");
});

Then("I should be open the posts related to {string}", (keyword) => {
  cy.contains(new RegExp(keyword, 'i')).click();
  cy.get(".article-body").should("contain","Mastering MongoDB with Node.js and Mongoose is an important step toward building modern, data-driven applications.");
});

Then("I should see a message saying {string}", (message) => {
  cy.url().should("include", "search");
  cy.get(".articles").contains(message).should("be.visible");
});
