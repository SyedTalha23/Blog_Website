import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AdminLoginPage from "../../support/pageObjects/AdminLoginPage";
import StandardUserLoginPage from "../../support/pageObjects/StandardUserLoginPage";

const adminLoginPage = new AdminLoginPage();
const standardUserLoginPage = new StandardUserLoginPage();

// ============================================================================
// COMMON STEP DEFINITIONS (Shared between Standard User and Admin User)
// ============================================================================

// --- Admin Login ---

Given("I am on the admin login page", () => {
  cy.visit("/admin");
});

When("I log in as admin with credentials from fixture", () => {
  cy.readFile("cypress/fixtures/adminUserCredentials.json").then((user) => {
    const username = user.adminuser1.username;
    const password = user.adminuser1.password;

    if (!username) {
      throw new Error("Admin fixture username is empty. Run admin registration first to populate the fixture.");
    }

    cy.visit("/admin");
    cy.conditionalWait(1000);

    cy.intercept("POST", "/admin").as("adminLoginRequest");
    adminLoginPage.getUsernameInput().clear().type(username);
    adminLoginPage.getPasswordInput().clear().type(password);
    adminLoginPage.getSubmitButton().click();

    cy.wait("@adminLoginRequest")
      .its("response.statusCode")
      .should("eq", 302);
    cy.conditionalWait(1000);
  });
});

// --- Standard User Login ---

Given("I am on the standard user login page", () => {
  cy.visit("/standardUser");
});

When("I log in as standard user with credentials from fixture", () => {
  cy.readFile("cypress/fixtures/standardUserCredentials.json").then((user) => {
    const username = user.standarduser1.username;
    const password = user.standarduser1.password;

    if (!username) {
      throw new Error("Standard user fixture username is empty. Run registration first to populate the fixture.");
    }

    cy.visit("/standardUser");
    cy.conditionalWait(1000);

    cy.intercept("POST", "/standardUser").as("standardUserLoginRequest");
    standardUserLoginPage.getUsernameInput().clear().type(username);
    standardUserLoginPage.getPasswordInput().clear().type(password);
    standardUserLoginPage.getSubmitButton().click();

    cy.wait("@standardUserLoginRequest")
      .its("response.statusCode")
      .should("eq", 302);
    cy.conditionalWait(1000);
  });
});

When("I log in with credentials from fixture", () => {
  cy.readFile("cypress/fixtures/standardUserCredentials.json").then((user) => {
    const username = user.standarduser1.username;
    const password = user.standarduser1.password;

    if (!username) {
      throw new Error("Standard user fixture username is empty. Run registration first to populate the fixture.");
    }

    cy.visit("/standardUser");
    cy.conditionalWait(1000);

    cy.intercept("POST", "/standardUser").as("standardUserLoginRequest");
    standardUserLoginPage.getUsernameInput().clear().type(username);
    standardUserLoginPage.getPasswordInput().clear().type(password);
    standardUserLoginPage.getSubmitButton().click();

    cy.wait("@standardUserLoginRequest")
      .its("response.statusCode")
      .should("eq", 302);
    cy.conditionalWait(1000);
  });
});

// --- Logout (Shared) ---

Then("I should be logged out", () => {
  cy.intercept("GET", "/logout").as("logoutRequest");
  cy.visit("/logout");
  cy.conditionalWait(1000);
  cy.wait("@logoutRequest");
  cy.getCookie("token").should("not.exist");
  cy.conditionalWait(1000);
});

// --- Navigation ---

Given("I am on the admin dashboard", () => {
  cy.visit("/adminDashboard");
  cy.conditionalWait(1000);
});

Given("I am on the standard user dashboard", () => {
  cy.visit("/userDashboard");
  cy.conditionalWait(1000);
});

When("I am on the questions page", () => {
  cy.visit("/questions");
  cy.conditionalWait(1000);
});

When("I am on the user posts page", () => {
  cy.visit("/user/posts");
  cy.conditionalWait(1000);
});

When("I am on the admin posts page", () => {
  cy.visit("/admin/posts");
  cy.conditionalWait(1000);
});

When("I am on the user comments page", () => {
  cy.visit("/user/comments");
  cy.conditionalWait(1000);
});

When("I am on the admin comments page", () => {
  cy.visit("/admin/comments");
  cy.conditionalWait(1000);
});

When("I am on the user Q&A activity page", () => {
  cy.visit("/user/qa");
  cy.conditionalWait(1000);
});

When("I am on the admin Q&A activity page", () => {
  cy.visit("/admin/qa");
  cy.conditionalWait(1000);
});


Then("I should be on the admin dashboard page", () => {
  cy.url().should("satisfy", (url) => {
    const pathname = new URL(url).pathname;

    return pathname.includes("/adminDashboard") || pathname === "/";
  });

  cy.conditionalWait(1000);
});

Then("I should be on the question detail page", () => {
  cy.url().should("match", /\/questions\/[a-fA-F0-9]{24}/);
  cy.conditionalWait(1000);
});

Then("I should see the question title {string}", (questionTitle) => {
  cy.contains("h1.article-title", questionTitle).should("be.visible");
  cy.conditionalWait(1000);
});

// ============================================================================
// SHARED Q&A STEP DEFINITIONS (Identical for both Standard User and Admin User)
// ============================================================================

When("I click on the Ask Question button", () => {
  cy.visit("/questions");
  cy.conditionalWait(1000);
  cy.get('a.btn.qa-ask-btn').click();
  cy.conditionalWait(1000);
});

Then("I should see the ask question form", () => {
  cy.get('input[name="title"]').should("be.visible");
  cy.get('.qa-ask-form button[type="submit"]').should("be.visible");
  cy.conditionalWait(1000);
});

When("I fill in the question title with {string}", (questionTitle) => {
  cy.get('input[name="title"]').clear().type(questionTitle);
  cy.wrap(questionTitle).as("questionTitle");
  cy.conditionalWait(1000);
});

When("I submit the question form", () => {
  cy.get('.qa-ask-form button[type="submit"]').click();
  cy.conditionalWait(1000);
  cy.url().should("match", /\/questions\/[a-fA-F0-9]{24}/);
  cy.conditionalWait(1000);
});

When("I have a question titled {string}", (questionTitle) => {
  cy.wrap(questionTitle).as("expectedQuestionTitle");
});

When("I am on the question detail page for {string}", (questionTitle) => {
  cy.visit("/questions");
  cy.conditionalWait(1000);
  cy.contains("a", questionTitle).click();
  cy.conditionalWait(1000);
});

When("I click on the Edit toggle for my question", () => {
  cy.get('.question-edit-toggle').first().click();
  cy.conditionalWait(1000);
});

When("I update the question title to {string}", (updatedQuestionTitle) => {
  cy.get('.question-edit-form input[name="title"]').clear().type(updatedQuestionTitle);
  cy.wrap(updatedQuestionTitle).as("updatedQuestionTitle");
  cy.conditionalWait(1000);
});

When("I click on the Save button for the question", () => {
  cy.get('.question-edit-form button[type="submit"]').click();
  cy.conditionalWait(1000);
  cy.url().should("match", /\/questions\/[a-fA-F0-9]{24}/);
  cy.conditionalWait(1000);
});

Then("I should see the edited question title {string}", (questionTitle) => {
  cy.contains("h1.article-title", questionTitle).should("be.visible");
  cy.conditionalWait(1000);
});

Given("I have an answer {string} on the question {string}", (answerText, questionTitle) => {
  cy.wrap(answerText).as("answerText");
  cy.wrap(questionTitle).as("questionTitleForAnswer");
});

When("I add an answer {string}", (answerText) => {
  cy.get('textarea[name="answer"]').clear().type(answerText);
  cy.get('.answer-form button[type="submit"]').click();
  cy.wrap(answerText).as("answerText");
  cy.conditionalWait(1000);
});

Then("I should see my answer posted {string}", (answerText) => {
  cy.contains('.comment-text', answerText).should("be.visible");
  cy.conditionalWait(1000);
});

Then("I should see the question titled {string} in the Q&A list", (questionTitle) => {
  cy.contains('a', questionTitle).should("be.visible");
  cy.conditionalWait(1000);
});

Then("I should see my answer {string} in the Q&A answers section", (answerText) => {
  cy.contains('.comment-text', answerText).should("be.visible");
  cy.conditionalWait(1000);
});

When("I click on the Edit toggle for my answer", () => {
  cy.get('.answer-edit-toggle').first().click();
  cy.conditionalWait(1000);
});

When("I update the answer to {string}", (updatedAnswer) => {
  cy.get('.answer-edit-form textarea[name="answer"]').clear().type(updatedAnswer);
  cy.wrap(updatedAnswer).as("updatedAnswer");
  cy.conditionalWait(1000);
});

When("I click on the Save button for the answer", () => {
  cy.get('.answer-edit-form button[type="submit"]').click();
  cy.conditionalWait(1000);
  cy.url().should("match", /\/questions\/[a-fA-F0-9]{24}/);
  cy.conditionalWait(1000);
});

Then("I should see the edited answer {string}", (answerText) => {
  cy.contains('.comment-text', answerText).should("be.visible");
  cy.conditionalWait(1000);
});

When("I click on the Delete button for my answer", () => {
  cy.get('.answer-item .comment-delete-form button[type="submit"]').first().click();
  cy.conditionalWait(1000);
});

Then("I should not see my answer {string}", (answerText) => {
  cy.contains('.comment-text', answerText).should("not.exist");
  cy.conditionalWait(1000);
});

When("I click on the Delete button for my question", () => {
  cy.get('.question-actions .comment-delete-form button[type="submit"]').click();
  cy.conditionalWait(1000);
  cy.location("pathname").should("eq", "/questions");
  cy.conditionalWait(1000);
  cy.reload();
  cy.conditionalWait(1000);
});

Then("I should not see the question titled {string}", (questionTitle) => {
  cy.contains('a', questionTitle).should("not.exist");
  cy.conditionalWait(1000);
});

// ============================================================================
// SHARED POST & COMMENT STEPS (Same routes for both user types)
// ============================================================================

When("I click on the Add New button", () => {
  cy.get('a.button[href="/adminAddPost"], a.button[href*="AddPost"]').first().click();
  cy.conditionalWait(1000);
});

Then("I should see the add new post form", () => {
  cy.contains("h2", "Add New Post").should("be.visible");
  cy.conditionalWait(1000);
});

When("I add a comment {string}", (commentText) => {
  cy.get('textarea[name="comment"]').clear().type(commentText);
  cy.get('.comment-form button[type="submit"]').click();
  cy.wrap(commentText).as("commentText");
  cy.conditionalWait(1000);
});

Then("I should see my comment posted {string}", (commentText) => {
  cy.contains('.comment-text', commentText).should("be.visible");
  cy.conditionalWait(1000);
});

When("I click on the Edit toggle for my comment", () => {
  cy.get('.comment-edit-toggle').first().click();
  cy.conditionalWait(1000);
});

When("I update the comment to {string}", (updatedComment) => {
  cy.get('.comment-edit-form textarea[name="comment"]').clear().type(updatedComment);
  cy.wrap(updatedComment).as("updatedCommentText");
  cy.conditionalWait(1000);
});

When("I click on the Save button for the comment", () => {
  cy.get('.comment-edit-form button[type="submit"]').click();
  cy.conditionalWait(1000);
});

Then("I should see the edited comment {string}", (commentText) => {
  cy.contains('.comment-text', commentText).should("be.visible");
  cy.conditionalWait(1000);
});

When("I click on the Delete button for my comment", () => {
  cy.get('.comment-delete-form button[type="submit"]').first().click();
  cy.conditionalWait(1000);
});

Then("I should not see my comment {string}", (commentText) => {
  cy.contains('.comment-text', commentText).should("not.exist");
  cy.conditionalWait(1000);
});

When("I fill in the post title and body with {string} and {string}", (title, body) => {
  cy.get('input[name="title"]').clear().type(title);
  cy.get('textarea[name="body"]').clear().type(body);
  cy.wrap({ title, body }).as("postData");
  cy.conditionalWait(1000);
});

When("I submit the post form", () => {
  cy.get('input[type="submit"][value="Add"]').click();
  cy.conditionalWait(1000);
  cy.url().should("include", "/userDashboard");
  cy.conditionalWait(1000);
});

When("I click on the Edit link on the post page", () => {
  cy.get('.admin-post-controls a.btn').click();
  cy.conditionalWait(1000);
});

// ============================================================================
// SHARED Q&A ACTIVITY PAGE STEPS (Same routes for both user types)
// ============================================================================

Then("I should see my question titled {string} in my questions list", (questionTitle) => {
  cy.contains('h3', 'My Questions').should("be.visible");
  cy.contains('a', questionTitle).should("be.visible");
  cy.conditionalWait(1000);
});

Then("I should see my answer {string} in my answers list", (answerText) => {
  cy.contains('h3', 'My Answers').should("be.visible");
  cy.contains('.comment-text', answerText).should("be.visible");
  cy.conditionalWait(1000);
});
