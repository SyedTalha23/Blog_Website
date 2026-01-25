Feature: Home Page
  As a guest user
  I want to browse and interact with the blog website
  So that I can read posts, navigate pages, and search for content

  Scenario: Guest visits the home page
    Given I am a guest user
    When I visit the home page
    Then I should see the home page and posts loaded

  Scenario: Guest opens a blog post
    Given I am a guest user
    And I am on the home page
    When I click on a blog post
    Then I should be redirected to the post detail page
    And I should see the full post content

  Scenario: Guest clicks on Next Page
    Given I am a guest user
    And I am on the home page
    When I click on the 'Next Page'
    Then I should see second page of blog posts

  Scenario: Guest clicks on About
    Given I am a guest user
    And I am on the home page
    When I click on the 'About'
    Then I should see About page of blog website with proper information

  Scenario: Guest clicks on Contact
    Given I am a guest user
    And I am on the home page
    When I click on the 'Contact'
    Then I should see Contact page of blog website with proper information

  Scenario: Guest searches for a post
    Given I am a guest user
    And I am on the home page
    When I search for a post with keyword 'mongoose'
    Then I should see posts related to 'mongoose'
    And I should be open the posts related to 'mongoose'

  Scenario: Guest searches with no results
    Given I am a guest user
    And I am on the home page
    When I search for a post with keyword 'randomnonsense'
    Then I should see a message saying 'No results found'
