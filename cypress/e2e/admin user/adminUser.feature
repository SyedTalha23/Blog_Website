# Feature: Admin User Authentication
#   As an admin user
#   I want to register and log in to the application
#   So that I can access the admin dashboard and manage all blog posts

#   Scenario: To verify that an Admin user should be able to register in the application
#     Given I am on the admin registration page
#     When I register as admin with username and password
#     Then I should see admin registration success

#   Scenario: To verify that an Admin user should be able to log in with registered credentials
#     Given I am on the admin login page
#     When I log in as admin with credentials from fixture
#     Then I should be on the admin dashboard page
#     And I should be logged in as an admin user

#   Scenario: To verify that an Admin user can create a new post from the admin dashboard
#     Given I am logged in as an admin user
#     When I am on the admin dashboard
#     And I click on the Add New button
#     Then I should see the add new post form
#     When I fill in the post title and body with "Admin Automation Test Post" and "This is a test post created by admin via Cypress automation"
#     And I submit the admin post form
#     Then I should see my new post in the admin dashboard
#     And I should be on the admin dashboard page
#     Then I should be logged out

#   Scenario: To verify that an Admin user can view the newly created post from the admin dashboard
#     Given I am logged in as an admin user
#     And I have a post titled "Admin Automation Test Post"
#     When I am on the admin dashboard
#     And I click on the post titled "Admin Automation Test Post"
#     Then I should be on the post detail page
#     And I should see the post title "Admin Automation Test Post"
#     Then I should be logged out

#   Scenario: To verify that an Admin user can view the post from the admin profile section
#     Given I am logged in as an admin user
#     And I have a post titled "Admin Automation Test Post"
#     When I am on the admin posts page
#     Then I should see the post titled "Admin Automation Test Post" in the admin posts section
#     Then I should be logged out

#   Scenario: To verify that an Admin user can edit a post from the admin dashboard
#     Given I am logged in as an admin user
#     And I have a post titled "Admin Automation Test Post"
#     When I am on the admin dashboard
#     And I click on the Admin Edit button for my post
#     Then I should be on the admin edit post page
#     When I update the post title and body to "Updated Admin Automation Test Post" and "This post has been updated by admin via automation"
#     And I click on the Admin Update button
#     Then I should see the edited post content "Updated Admin Automation Test Post"
#     And I should be on the post detail page
#     Then I should be logged out

#   Scenario: To verify that an Admin user can upvote a post
#     Given I am logged in as an admin user
#     And I have a post titled "Updated Admin Automation Test Post"
#     When I am on the admin post detail page for "Updated Admin Automation Test Post"
#     And I click on the Upvote button
#     Then I should see the upvote count increase
#     Then I should be logged out

#   Scenario: To verify that an Admin user can downvote a post
#     Given I am logged in as an admin user
#     And I have a post titled "Updated Admin Automation Test Post"
#     When I am on the admin post detail page for "Updated Admin Automation Test Post"
#     And I click on the Downvote button
#     Then I should see the downvote count increase
#     Then I should be logged out

#   Scenario: To verify that an Admin user can add a comment to a post
#     Given I am logged in as an admin user
#     And I have a post titled "Updated Admin Automation Test Post"
#     When I am on the admin post detail page for "Updated Admin Automation Test Post"
#     And I add a comment "This is an admin automated test comment"
#     Then I should see my comment posted "This is an admin automated test comment"
#     Then I should be logged out

#   Scenario: To verify that an Admin user can view the added comment from the admin profile section
#     Given I am logged in as an admin user
#     And I have a comment "This is an admin automated test comment" on the post "Updated Admin Automation Test Post"
#     When I am on the admin comments page
#     Then I should see my comment "This is an admin automated test comment" in the admin profile section
#     Then I should be logged out

#   Scenario: To verify that an Admin user can edit their comment
#     Given I am logged in as an admin user
#     And I have a comment "This is an admin automated test comment" on the post "Updated Admin Automation Test Post"
#     When I am on the admin post detail page for "Updated Admin Automation Test Post"
#     And I click on the Edit toggle for my comment
#     And I update the comment to "This is an updated admin automated test comment"
#     And I click on the Save button for the comment
#     Then I should see the edited comment "This is an updated admin automated test comment"
#     Then I should be logged out

#   Scenario: To verify that an Admin user can edit a post from the post page itself
#     Given I am logged in as an admin user
#     And I have a post titled "Updated Admin Automation Test Post"
#     When I am on the admin post detail page for "Updated Admin Automation Test Post"
#     And I click on the Edit link on the post page
#     Then I should be on the admin edit post page
#     When I update the post title and body to "Final Admin Updated Post" and "This is the final version of the admin post"
#     And I click on the Admin Update button
#     Then I should see the edited post content "Final Admin Updated Post"
#     Then I should be logged out

#   Scenario: To verify that an Admin user can delete their comment
#     Given I am logged in as an admin user
#     And I have a comment "This is an updated admin automated test comment" on the post "Final Admin Updated Post"
#     When I am on the admin post detail page for "Final Admin Updated Post"
#     And I click on the Delete button for my comment
#     Then I should not see my comment "This is an updated admin automated test comment"
#     Then I should be logged out

#   Scenario: To verify that an Admin user can delete a post from the admin dashboard
#     Given I am logged in as an admin user
#     And I have a post titled "Final Admin Updated Post"
#     When I am on the admin dashboard
#     And I click on the Admin Delete button for my post
#     Then I should not see my post titled "Final Admin Updated Post" in the admin dashboard
#     Then I should be logged out

#   Scenario: To verify that an Admin user can ask a question
#     Given I am logged in as an admin user
#     When I am on the questions page
#     And I click on the Ask Question button
#     Then I should see the ask question form
#     When I fill in the question title with "Admin Automation Test Question"
#     And I submit the question form
#     Then I should be on the question detail page
#     And I should see the question title "Admin Automation Test Question"
#     Then I should be logged out

#   Scenario: To verify that an Admin user can edit their question
#     Given I am logged in as an admin user
#     And I have a question titled "Admin Automation Test Question"
#     When I am on the question detail page for "Admin Automation Test Question"
#     And I click on the Edit toggle for my question
#     When I update the question title to "Updated Admin Automation Test Question"
#     And I click on the Save button for the question
#     Then I should see the edited question title "Updated Admin Automation Test Question"
#     Then I should be logged out

#   Scenario: To verify that an Admin user can answer a question
#     Given I am logged in as an admin user
#     And I have a question titled "Updated Admin Automation Test Question"
#     When I am on the question detail page for "Updated Admin Automation Test Question"
#     And I add an answer "This is an admin automated test answer"
#     Then I should see my answer posted "This is an admin automated test answer"
#     Then I should be logged out

#   Scenario: To verify that an Admin user can view their question through the Q&A section
#     Given I am logged in as an admin user
#     And I have a question titled "Updated Admin Automation Test Question"
#     When I am on the questions page
#     Then I should see the question titled "Updated Admin Automation Test Question" in the Q&A list
#     Then I should be logged out

#   Scenario: To verify that an Admin user can view their answer through the Q&A section
#     Given I am logged in as an admin user
#     And I have an answer "This is an admin automated test answer" on the question "Updated Admin Automation Test Question"
#     When I am on the question detail page for "Updated Admin Automation Test Question"
#     Then I should see my answer "This is an admin automated test answer" in the Q&A answers section
#     Then I should be logged out

#   Scenario: To verify that an Admin user can view their question through my profile section
#     Given I am logged in as an admin user
#     And I have a question titled "Updated Admin Automation Test Question"
#     When I am on the admin Q&A activity page
#     Then I should see my question titled "Updated Admin Automation Test Question" in my questions list
#     Then I should be logged out

#   Scenario: To verify that an Admin user can view their answer through my profile section
#     Given I am logged in as an admin user
#     And I have an answer "This is an admin automated test answer" on the question "Updated Admin Automation Test Question"
#     When I am on the admin Q&A activity page
#     Then I should see my answer "This is an admin automated test answer" in my answers list
#     Then I should be logged out

#   Scenario: To verify that an Admin user can edit their answer
#     Given I am logged in as an admin user
#     And I have an answer "This is an admin automated test answer" on the question "Updated Admin Automation Test Question"
#     When I am on the question detail page for "Updated Admin Automation Test Question"
#     And I click on the Edit toggle for my answer
#     When I update the answer to "This is an updated admin automated test answer"
#     And I click on the Save button for the answer
#     Then I should see the edited answer "This is an updated admin automated test answer"
#     Then I should be logged out

#   Scenario: To verify that an Admin user can delete their answer
#     Given I am logged in as an admin user
#     And I have an answer "This is an updated admin automated test answer" on the question "Updated Admin Automation Test Question"
#     When I am on the question detail page for "Updated Admin Automation Test Question"
#     And I click on the Delete button for my answer
#     Then I should not see my answer "This is an updated admin automated test answer"
#     Then I should be logged out

#   Scenario: To verify that an Admin user can delete their question
#     Given I am logged in as an admin user
#     And I have a question titled "Updated Admin Automation Test Question"
#     When I am on the question detail page for "Updated Admin Automation Test Question"
#     And I click on the Delete button for my question
#     Then I should not see the question titled "Updated Admin Automation Test Question"
#     Then I should be logged out

