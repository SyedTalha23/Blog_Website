import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AdminRegisterPage from "../../support/pageObjects/AdminRegisterPage";
import AdminLoginPage from "../../support/pageObjects/AdminLoginPage";
import AdminAddPostPage from "../../support/pageObjects/AdminAddPostPage";
import AdminEditPostPage from "../../support/pageObjects/AdminEditPostPage";
import AdminPostPage from "../../support/pageObjects/AdminPostPage";

const adminRegisterPage = new AdminRegisterPage();
const adminLoginPage = new AdminLoginPage();
const adminAddPostPage = new AdminAddPostPage();
const adminEditPostPage = new AdminEditPostPage();
const adminPostPage = new AdminPostPage();

// ============================================================================
// ADMIN USER STEP DEFINITIONS (Admin-specific steps)
// ============================================================================

// --- Admin Registration ---

Given("I am on the admin registration page", () => {
  cy.visit("/adminRegister");
  cy.conditionalWait(1000);
});

When("I register as admin with username and password", () => {
  cy.task("readEnvSecret").then((secret) => {
    const adminSecret = secret;
    const randomUsername = `adminuser${Math.floor(Math.random() * 999999)}`.slice(0, 19);
    const password = "Admin@123";

  adminRegisterPage.getUsernameInput().clear().type(randomUsername);
  adminRegisterPage.getPasswordInput().clear().type(password);
  adminRegisterPage.getAdminSecretInput().clear().type(adminSecret);
  adminRegisterPage.getSubmitButton().click();
  cy.conditionalWait(1000);

  cy.writeFile(
    "cypress/fixtures/adminUserCredentials.json",
    {
      adminuser1: {
        username: randomUsername,
        password: password,
      },
    }
  );
  });
});

Then("I should see admin registration success", () => {
  cy.contains("Admin Registration Successful!").should("be.visible");
  cy.conditionalWait(1000);
});

Then("I should be logged in as an admin user", () => {
  cy.getCookie("token").should("exist");
  cy.conditionalWait(1000);
});

Given("I am logged in as an admin user", () => {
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

// --- Admin Post Creation ---

When("I submit the admin post form", () => {
  adminAddPostPage.getAddButton().click();
  cy.conditionalWait(1000);
  cy.url().should("include", "/adminDashboard");
  cy.conditionalWait(1000);
});

Then("I should see my new post in the admin dashboard", () => {
  cy.contains("Admin Automation Test Post").should("be.visible");
  cy.conditionalWait(1000);
});

// --- Admin Post Edit ---

When("I click on the Admin Edit button for my post", () => {
  cy.get("@expectedPostTitle").then((postTitle) => {
    cy.contains("li", postTitle).within(() => {
      cy.get("a.btn[href*='/editPost/']").click();
    });
  });
  cy.conditionalWait(1000);
});

Then("I should be on the admin edit post page", () => {
  cy.url().should("match", /\/editPost\/[a-fA-F0-9]{24}/);
  cy.conditionalWait(1000);
});

When("I click on the Admin Update button", () => {
  adminEditPostPage.getUpdateButton().click();
  cy.conditionalWait(1000);
});

// --- Admin Post Delete ---

When("I click on the Admin Delete button for my post", () => {
  cy.get("@expectedPostTitle").then((postTitle) => {
    cy.contains("li", postTitle).within(() => {
      adminPostPage.getDeletePostButton().click();
    });
  });
  cy.conditionalWait(1000);
  cy.url().should("include", "/adminDashboard");
  cy.conditionalWait(1000);
});

Then("I should not see my post titled {string} in the admin dashboard", (postTitle) => {
  cy.contains("a", postTitle).should("not.exist");
  cy.conditionalWait(1000);
});

// --- Admin Questions ---


When("I have a comment {string} on the post {string}", (commentText, postTitle) => {
  cy.wrap(commentText).as("expectedCommentText");
  cy.wrap(postTitle).as("expectedPostTitleForComment");
});

Then("I should see my comment {string} in the admin profile section", (commentText) => {
  cy.contains('.comment-text', commentText).should("be.visible");
  cy.conditionalWait(1000);
});

Then("I should see the post titled {string} in the admin posts section", (postTitle) => {
  cy.contains("a", postTitle).should("be.visible");
  cy.conditionalWait(1000);
});

When("I am on the admin post detail page for {string}", (postTitle) => {
  cy.visit("/adminDashboard");
  cy.conditionalWait(1000);
  cy.contains("a", postTitle).click();
  cy.conditionalWait(1000);
});
