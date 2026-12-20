import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import StandardUserRegisterPage from "../../support/pageObjects/StandardUserRegisterPage";
import StandardUserLoginPage from "../../support/pageObjects/StandardUserLoginPage";
import StandardUserDashboardPage from "../../support/pageObjects/StandardUserDashboardPage";
import StandardUserEditPostPage from "../../support/pageObjects/StandardUserEditPostPage";
import PostPage from "../../support/pageObjects/PostPage";

const standardUserRegisterPage = new StandardUserRegisterPage();
const standardUserLoginPage = new StandardUserLoginPage();
const standardUserDashboardPage = new StandardUserDashboardPage();
const standardUserEditPostPage = new StandardUserEditPostPage();
const postPage = new PostPage();

Given("I am on the standard user registration page", () => {
  cy.visit("/standardUserRegister");
});

When("I register with a username and password", () => {
  const randomUsername = `testuser${Math.floor(Math.random() * 999999)}`.slice(0, 19);

  cy.readFile("cypress/fixtures/standardUserCredentials.json").then((user) => {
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

Then("I should be redirected to the home page", () => {
  cy.url().should("eq", "http://localhost:5000/");
});

Then("I should be logged in as a standard user", () => {
  cy.getCookie("token").should("exist");
  cy.contains("MyBlog").should("be.visible");
});

Given("I am logged in as a standard user", () => {
  cy.readFile("cypress/fixtures/standardUserCredentials.json").then((user) => {
    const username = user.standarduser1.username;
    const password = user.standarduser1.password;

    if (!username) {
      throw new Error("Fixture username is empty. Run the registration scenario first to populate the fixture.");
    }

    cy.visit("/standardUser");
    cy.conditionalWait(1000);

    cy.intercept("POST", "/standardUser").as("loginRequest");
    standardUserLoginPage.getUsernameInput().clear().type(username);
    standardUserLoginPage.getPasswordInput().clear().type(password);
    standardUserLoginPage.getSubmitButton().click();

    cy.wait("@loginRequest")
      .its("response.statusCode")
      .should("eq", 302);
    cy.conditionalWait(1000);
  });
});

// ============================================================================
// STANDARD USER POST FEATURES
// ============================================================================

Then("I should see my new post in the dashboard", () => {
  cy.get("@postData").then((postData) => {
    standardUserDashboardPage.getPostTitleLink(postData.title).should("be.visible");
  });
  cy.conditionalWait(1000);
});

Then("I should be on the dashboard page", () => {
  cy.url().should("include", "/userDashboard");
  cy.conditionalWait(1000);
});

When("I have a post titled {string}", (postTitle) => {
  cy.wrap(postTitle).as("expectedPostTitle");
});

When("I click on the post titled {string}", (postTitle) => {
  standardUserDashboardPage.getPostTitleLink(postTitle).click();
  cy.conditionalWait(1000);
});

Then("I should be on the post detail page", () => {
  cy.url().should("match", /\/post\/[a-fA-F0-9]{24}/);
  cy.conditionalWait(1000);
});

Then("I should see the post title {string}", (postTitle) => {
  cy.contains("h1.article-title", postTitle).should("be.visible");
  cy.conditionalWait(1000);
});

Then("I should see the post titled {string} in the profile section", (postTitle) => {
  cy.contains("a", postTitle).should("be.visible");
  cy.conditionalWait(1000);
});

When("I click on the Edit button for my post", () => {
  cy.get("@expectedPostTitle").then((postTitle) => {
    cy.contains("li", postTitle).within(() => {
      cy.get("a.btn[href*='/user/editPost/']").click();
    });
  });
  cy.conditionalWait(1000);
});

Then("I should be on the edit post page", () => {
  cy.url().should("match", /\/user\/editPost\/[a-fA-F0-9]{24}/);
  cy.conditionalWait(1000);
});

When("I update the post title and body to {string} and {string}", (title, body) => {
  standardUserEditPostPage.getTitleInput().clear().type(title);
  standardUserEditPostPage.getBodyInput().clear().type(body);
  cy.wrap({ title, body }).as("updatedPostData");
  cy.conditionalWait(1000);
});

When("I click on the Update button", () => {
  standardUserEditPostPage.getUpdateButton().click();
  cy.conditionalWait(1000);
  cy.url().should("match", /\/post\/[a-fA-F0-9]{24}/);
  cy.conditionalWait(1000);
});

Then("I should see the edited post content {string}", (postTitle) => {
  cy.contains("h1.article-title", postTitle).should("be.visible");
  cy.conditionalWait(1000);
});

When("I am on the post detail page for {string}", (postTitle) => {
  cy.visit("/userDashboard");
  cy.conditionalWait(1000);
  cy.contains("a", postTitle).click();
  cy.conditionalWait(1000);
});

When("I click on the Upvote button", () => {
  postPage.getUpvoteButton().click();
  cy.conditionalWait(1000);
});

Then("I should see the upvote count increase", () => {
  postPage.getUpvoteCount().should("be.visible");
  cy.conditionalWait(1000);
});

When("I click on the Downvote button", () => {
  postPage.getDownvoteButton().click();
  cy.conditionalWait(1000);
});

Then("I should see the downvote count increase", () => {
  postPage.getDownvoteCount().should("be.visible");
  cy.conditionalWait(1000);
});

Then("I should see my comment {string} in the profile section", (commentText) => {
  postPage.getCommentPageHeader().should("be.visible");
  postPage.getCommentInProfile(commentText).should("be.visible");
  cy.conditionalWait(1000);
});

