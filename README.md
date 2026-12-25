# Blog Website (Node.js & MongoDB)

A full-featured blog website built using Node.js, Express, MongoDB, and EJS.
This project supports admin users, standard users, authentication, CRUD operations for blog posts, comments, upvote/downvote voting, and a dedicated Q&A section, along with pagination and search.

---

## Features

- Admin and Standard User roles with distinct capabilities
- JWT-based authentication using cookies (separate user models)
- Create, edit, delete blog posts
- Add, edit, delete comments on blog posts
- Upvote and downvote posts (with toggle and duplicate-vote prevention)
- Pagination and search functionality
- Dedicated Q&A section (ask questions, post answers, edit/delete Q&A content)
- **My Profile link on home page** — logged-in users see a role-based profile link in the navigation header (admins → `/admin/profile`, standard users → `/user/profile`)
- EJS templating with layouts
- MongoDB integration using Mongoose
- Utility scripts for test data management

---

## Tech Stack

- Node.js
- Express.js
- MongoDB + Mongoose
- EJS
- JWT Authentication
- Express Sessions
- Cypress
- Cucumber (BDD)

---

## Project Structure (High Level)

- server/ – Backend logic (routes, models, config) including blog posts, comments, voting, and Q&A
- views/ – EJS templates and layouts
- public/ – Static assets (CSS, JS, images)
- testDataUtilityScripts/ – Scripts for creating/deleting test data (posts, questions, users)
- cypress/ – UI automation suite

---

## User Roles: Guest, Standard User & Admin User

The application supports three levels of access — unauthenticated guest viewers, standard users, and admin users:

| Capability | Guest (no login) | Standard User | Admin User |
|------------|-----------------|---------------|------------|
| View home page & posts | ✅ | ✅ | ✅ |
| View post details & comments | ✅ | ✅ | ✅ |
| View About / Contact pages | ✅ | ✅ | ✅ |
| Search posts | ✅ | ✅ | ✅ |
| View Q&A questions & answers | ✅ | ✅ | ✅ |
| Vote on posts | ❌ | ✅ | ✅ |
| Comment on posts | ❌ | ✅ | ✅ |
| Edit own comments | ❌ | ✅ | ✅ |
| Delete any comment | ❌ | ❌ (own only) | ✅ |
| View own profile from home page | ❌ | ✅ | ✅ |
| Ask questions (Q&A) | ❌ | ✅ | ✅ |
| Answer questions (Q&A) | ❌ | ✅ | ✅ |
| Edit own Q&A content | ❌ | ✅ | ✅ |
| Delete any Q&A content | ❌ | ❌ (own only) | ✅ |
| Create blog posts | ❌ | ✅ | ✅ |
| Edit/delete any post | ❌ | ✅ (own only) | ✅ |
| Admin dashboard access | ❌ | ❌ | ✅ |

### Guest Viewers (Public Access)

Guests can browse the site without logging in. Publicly accessible pages include:
- **Home page** — paginated list of blog posts
- **Post detail pages** — full post content, comments, and vote counts
- **About & Contact pages**
- **Search** — find posts by keyword
- **Q&A listing & question detail pages** — view questions and answers

Guests cannot vote, comment, ask/answer questions, or create posts — those actions require logging in as a standard or admin user.

---

## User Roles: Admin vs Standard User

The application supports two distinct logged-in user types, each with its own model, login route, dashboard, and layout:

| Capability | Admin User | Standard User |
|------------|-----------|---------------|
| User model | `adminUser` | `standardUser` |
| Login route | `/admin` | `/standardUser` |
| Registration | Requires `ADMIN_REGISTRATION_SECRET` key | Open registration (no secret key) |
| Dashboard | `/adminDashboard` | `/userDashboard` |
| Layout | `admin.ejs` | `standardUser.ejs` |
| View all posts | ✅ | ✅ |
| Create blog posts | ✅ | ✅ |
| Edit own posts | ✅ (any post) | ✅ (own only, dashboard button disabled for others) |
| Delete any post | ✅ (admin only) | ❌ |
| Vote on posts | ✅ | ✅ |
| Comment on posts | ✅ | ✅ |
| Edit own comments | ✅ | ✅ |
| Delete any comment | ✅ (admin can delete any) | ❌ (own only) |
| Ask questions (Q&A) | ✅ | ✅ |
| Answer questions (Q&A) | ✅ | ✅ |
| Edit own Q&A content | ✅ | ✅ |
| Delete any Q&A content | ✅ (admin can delete any) | ❌ (own only) |

### Key Differences

- **Admin registration** is restricted by a secret key (`ADMIN_REGISTRATION_SECRET` in `.env`) to prevent unauthorized admin creation.
- **Post management** — admins can edit/delete any post; standard users can edit/delete their own posts only
- **Comment/Q&A moderation** — admins can delete any comment or Q&A item; standard users can only edit/delete their own.
- **Separate authentication** — each role uses its own Mongoose model and issues its own JWT with the corresponding role (`adminUser` or `standardUser`).

---

## Environment Variables

Create a `.env` file in the root directory with the following values:

MONGODB_URI=your_mongodb_connection_string  
JWT_SECRET=your_jwt_secret  
SESSION_SECRET=your_session_secret  
ADMIN_REGISTRATION_SECRET=admin_reg_secret
NODE_ENV=development/production
PORT=your_port_default_will_be_5000
---

## Running the Project

Install dependencies:

npm install

Start the application:

npm start

Open in browser:

http://localhost:5000

---

## Utility Scripts

Delete all posts:

node testDataUtilityScripts/deleteAllPosts.js

Create multiple posts:

node testDataUtilityScripts/createMultiplePosts.js

Delete all questions:

node testDataUtilityScripts/deleteAllQuestions.js

Create multiple questions:

node testDataUtilityScripts/createMultipleQuestions.js

(Similar scripts exist for creating and deleting admin and standard users.)

---

## Notes

This project started from a Node.js blog tutorial and the original application has been extended and enhanced by Syed Talha Ahmed with:
- Custom features and improvements to the blog application
- Additional refinements to existing functionality
- A complete Cypress UI automation test suite implemented using BDD Cucumber
- Page Object Model–based test architecture
- Reusable step definitions and test utilities for realistic SDET practice

This project is intended for:
- Learning full stack web development using Node.js
- QA / SDET automation practice using a real-world application

## Purpose of this Project

This project is intended for:
- Learning and practicing full-stack web development using Node.js, Express, and MongoDB
- Hands-on SDET automation practice using a real-world application
- Demonstrating Cypress + Cucumber (BDD) automation skills in a production-like setup

## Runtime Requirements

- Node.js: v22.24.0
- npm: 10.9.9

## Dependency Management

- All project dependencies and their resolved versions
  are maintained in `package-lock.json`.
- Run `npm ci` to install dependencies using the committed lockfile.

## CI/CD – Jenkins Integration

Configured Jenkins pipeline to:

- Install project dependencies.
- Clean previous test results and reports.
- Check whether the application is already running on port 5000 and stop it if found.
- Start the application with environment variables injected through Jenkins credentials.
- Wait for the application to become available before running tests.
- Execute Cypress tests sequentially in headless mode.
- Stop the application after test execution.
- Publish Allure reports and generate a custom HTML test report.
- Archive test results, screenshots, videos, and reports.
- Send email notifications with the HTML report attached.

## Commonly used commands

npm run dev
- To run blog application with nodemon for devlopment.
- It automatically restarts application when files change.

npm run start
- To run blog application with node
- It does not automatically restarts application when files change.

npm run cy:open
- To run cypress tests through GUI.

./run-tests.sh
- Bash script to run Cypress WEB automation tests in headless mode using electron browser.

npm run allure:generate
- To generate allure report after the test exection.

npm run allure:open
- To open the generated allure report.

npx http-server -p 8000
- To host http server serving allure report, cd into the report folder containing index.html then run the command.

npm run report:simple
- To generate a simple and lighweight html report from allure-results, make sure to empty allure-results folder before test execution.

docker build -t blog-app .
- To build docker image of the blog app

docker images
- To list docker images

docker run -d --name blog-app --env-file .env -p 5000:5000 blog-app
- To create and start docker container containing the blog app

docker ps
- To see currently running containers

docker logs blog-app
- To see blog-app's console output/log

docker stop blog-app
- To stop blog-app container

docker start blog-app
- To start already existing container again

docker rm blog-app
- To remove blog-app container

docker pull cypress/included:13.17.0
- To pull cypress image

docker network create blog-network
- To create docker network with name blog-network

docker network ls
- To list docker networks

docker network connect blog-network blog-app
- To connect blog-app container to created blog-network

docker network inspect blog-network
- To displays detailed network information, including the containers connected to blog-network.

docker run --rm --network blog-network curlimages/curl:latest http://blog-app:5000
- To verify temporary curl container can successfully reach application through blog-network using the hostname blog-app.

docker build -f Dockerfile.cypress -t blog-cypress .
- To build docker image of cypress tests for blog app.

docker run --rm --name cypress-runner --network blog-network -e CYPRESS_BASE_URL=http://blog-app:5000 --env-file .env -v "%cd%\allure-results:/app/allure-results" -v "%cd%\cypress\screenshots:/app/cypress/screenshots" -v "%cd%\cypress\videos:/app/cypress/videos" blog-cypress
- To run all Cypress tests inside a Docker container connected to the application, pass the required environment variables, save test reports and artifacts to the local project folders, and automatically remove the container after execution.

docker compose config
- To validates compose.yaml.

docker compose up --build -d blog-app
- To run the application container though docker compose.

docker compose ps
- To view running containers associated with Compose project

docker compose run --build --rm cypress
- To run the cypress tests container though docker compose.

docker compose up --build --abort-on-container-exit --exit-code-from cypress
- To start blog app container then run cypress test container in one go.

docker compose down
- To stop and remove the Compose containers and its automatically created network.