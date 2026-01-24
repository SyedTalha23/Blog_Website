Feature: Visit Home Page

  As a guest user
  I want to visit the home page
  So that I can see the blog landing page

  Scenario: Guest visits the home page
    Given I am a guest user
    When I visit the home page
    Then I should see the home page and posts loaded
