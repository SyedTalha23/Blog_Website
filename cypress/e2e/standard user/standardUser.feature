Feature: Standard User Authentication
  As a standard user
  I want to register and log in to the application
  So that I can access my dashboard and interact with the blog

  Scenario: To verify that a Standard user should be able to register in the application
    Given I am on the standard user registration page
    When I register with a username and password
    Then I should see registration success

  Scenario: To verify that a Standard user should be able to log in with registered credentials
    Given I am on the standard user login page
    When I log in with credentials from fixture
    Then I should be redirected to the home page
    And I should be logged in as a standard user