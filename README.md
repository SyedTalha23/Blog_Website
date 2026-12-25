# Blog Website – Node.js, MongoDB, Cypress, Jenkins & Docker

A full-featured blog application built with **Node.js, Express, MongoDB, and EJS**, with role-based authentication, blog and Q&A functionality, and a **Cypress UI automation suite using Cucumber (BDD)**.

The project supports three ways of working:

- **Local development:** run the application directly with Node.js.
- **Docker:** run the application and Cypress test runner in separate containers using Docker Compose.
- **Jenkins:** execute the existing Windows-based CI automation pipeline, publish reports, archive artifacts, and send email notifications.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [User Roles and Permissions](#user-roles-guest-standard-user-admin-user)
- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Run Locally](#run-locally)
- [Cypress UI Automation](#cypress-ui-automation)
- [Utility Scripts](#utility-scripts)
- [Jenkins CI Integration](#jenkins-ci-integration)
- [Docker – Application and Cypress Containers](#docker--application-and-cypress-containers)
  - [Docker Architecture](#docker-architecture)
  - [Docker Files](#docker-files)
  - [Install and Verify Docker](#install-and-verify-docker)
  - [Initial Docker Setup](#initial-docker-setup)
  - [Run the App and Tests Together](#run-the-app-and-tests-together)
  - [Run the App Separately](#run-the-app-separately)
  - [Run Cypress Against the Running App](#run-cypress-against-the-running-app)
  - [Reports and Test Artifacts](#reports-and-test-artifacts)
  - [Docker Lifecycle and Inspection Commands](#docker-lifecycle-and-inspection-commands)
  - [Docker Storage Concepts](#docker-storage-concepts)
  - [Stop Docker Desktop and WSL2](#stop-docker-desktop-and-wsl2)
  - [Docker Troubleshooting](#docker-troubleshooting)
- [Commonly Used Commands](#commonly-used-commands)
- [Dependency Management](#dependency-management)
- [Project Background and Purpose](#project-background-and-purpose)

---

## Features

- Guest, Standard User, and Admin User access levels.
- Separate Admin and Standard User models and authentication flows.
- JWT-based authentication using cookies.
- Create, edit, and delete blog posts.
- Add, edit, and delete comments on blog posts.
- Upvote and downvote posts, including vote toggling and duplicate-vote prevention.
- Pagination and post search.
- Dedicated Q&A section: ask questions, post answers, and edit/delete Q&A content.
- Role-based profile links in the home page navigation:
  - Admin users: `/admin/profile`
  - Standard users: `/user/profile`
- EJS templates and layouts.
- MongoDB integration using Mongoose.
- Utility scripts for managing test data.
- Cypress UI automation implemented with Cucumber (BDD), Page Object Model, reusable step definitions, and test utilities.

---

## Tech Stack

| Area | Technologies |
|---|---|
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| View engine | EJS |
| Authentication | JWT, cookies, Express Sessions |
| UI automation | Cypress 13.17.0 |
| BDD | Cucumber |
| Test reporting | Allure, custom HTML report |
| CI automation | Jenkins |
| Containerization | Docker, Docker Compose |

---

## Project Structure

High-level project directories and files:

| Path | Purpose |
|---|---|
| `server/` | Backend logic, routes, models, and database configuration for posts, comments, voting, and Q&A. |
| `views/` | EJS templates and layouts. |
| `public/` | Static assets such as CSS, JavaScript, and images. |
| `testDataUtilityScripts/` | Scripts for creating and deleting test data, including posts, questions, and users. |
| `cypress/` | Cypress UI automation suite, feature files, step definitions, and supporting test code. |
| `cypress.config.js` | Cypress configuration, including the configurable application base URL. |
| `Dockerfile` | Builds the blog application image. |
| `Dockerfile.cypress` | Builds the Cypress test-runner image. |
| `compose.yaml` | Defines the application and Cypress services. |
| `.dockerignore` | Files excluded from the application Docker build context. |
| `Dockerfile.cypress.dockerignore` | Files excluded from the Cypress Docker build context. |
| `Jenkinsfile` | Jenkins pipeline definition, if maintained in the repository. |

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

## Prerequisites

For local development:

- **Node.js:** `v22.24.0`
- **npm:** `10.9.9`
- A MongoDB Atlas database and connection string.
- Git (to clone the repository).

For Docker usage, install Docker Desktop for Windows and use its WSL 2 backend.

For Jenkins usage, a working Jenkins installation and the configured tools, credentials, and plugins are required. The existing pipeline runs on Windows.

---

## Environment Configuration

Create a `.env` file in the project root. Use your own values; do not commit this file or share its secrets.

```dotenv
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
SESSION_SECRET=your_session_secret
ADMIN_REGISTRATION_SECRET=your_admin_registration_secret
NODE_ENV=development
PORT=5000
```

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string used by Mongoose. |
| `JWT_SECRET` | Secret used to sign/verify JWTs. |
| `SESSION_SECRET` | Secret used by Express Session. |
| `ADMIN_REGISTRATION_SECRET` | Secret required for admin registration. |
| `NODE_ENV` | Runtime environment, such as `development` or `production`. |
| `PORT` | Application port. Defaults to `5000` if not provided. |

Keep `.env` local. The Docker configuration reads it at runtime; it is excluded from the Docker build contexts. Jenkins uses credentials/environment injection for its pipeline rather than requiring secrets to be committed to the repository.

---

## Run Locally

1. Clone the repository.
2. Open CMD in the project root.
3. Create and populate the `.env` file.
4. Install dependencies:

```cmd
npm ci
```

5. Start the application:

```cmd
npm start
```

6. Open the application:

```text
http://localhost:5000
```

For development with automatic restart on file changes, use:

```cmd
npm run dev
```

Stop the local application with `Ctrl+C` in the terminal where it is running.

---

## Cypress UI Automation

The project includes a Cypress UI automation suite using Cucumber (BDD) and a Page Object Model-based structure. Feature files describe scenarios, while reusable step definitions and page objects support the test implementation.

### Open Cypress interactively

```cmd
npm run cy:open
```

This opens the Cypress Test Runner GUI.

### Run Cypress headlessly

```cmd
npm run cy:run
```

The project also includes a Bash script for running the UI automation suite headlessly:

```bash
./run-tests.sh
```

The script is intended to be run from a Bash-compatible terminal.

### Cypress base URL

The Cypress configuration supports the `CYPRESS_BASE_URL` environment variable:

- Local execution defaults to `http://localhost:5000`.
- Docker Compose supplies `http://blog-app:5000`, using the Compose service name for container-to-container communication.

This allows the same Cypress suite to target the local application or the Dockerized application without maintaining separate test configurations.

---

## Utility Scripts

The `testDataUtilityScripts/` directory contains scripts for creating and deleting test data.

Examples:

| Task | Command |
|---|---|
| Delete all posts | `node testDataUtilityScripts/deleteAllPosts.js` |
| Create multiple posts | `node testDataUtilityScripts/createMultiplePosts.js` |
| Delete all questions | `node testDataUtilityScripts/deleteAllQuestions.js` |
| Create multiple questions | `node testDataUtilityScripts/createMultipleQuestions.js` |

Similar scripts are available for creating and deleting Admin and Standard Users.

**Caution:** Deletion scripts modify database data. Verify the configured database before running them, especially if `.env` points to a database containing data you want to keep.

---

## Jenkins CI Integration

The project has an existing Jenkins pipeline configured to automate application startup, Cypress execution, reporting, and notifications.

The current Windows-based pipeline performs the following tasks:

1. Installs project dependencies.
2. Cleans previous test results and reports.
3. Checks whether the application is already running on port `5000` and stops it if found.
4. Starts the application with environment variables injected through Jenkins credentials.
5. Waits for the application to become available.
6. Executes Cypress tests sequentially in headless mode.
7. Stops the application after test execution.
8. Publishes Allure reports and generates a custom HTML test report.
9. Archives test results, screenshots, videos, and reports.
10. Sends email notifications with the HTML report attached.

The pipeline is currently designed to run on Windows Jenkins. Docker is an additional execution option; the existing Jenkins pipeline does not need Docker to run. Docker-based execution can be integrated into Jenkins separately if the pipeline is later changed to invoke Docker Compose.

---

# Docker – Application and Cypress Containers

## What Docker does in this project

Docker packages software and its runtime dependencies into images, which can be used to create containers. In this project, Docker provides a repeatable way to run the blog application and its Cypress test runner in separate, isolated environments.

The project has two main Docker services:

- **`blog-app`:** runs the Node.js/Express application on port `5000`.
- **`cypress`:** contains Cypress `13.17.0` and the project's test dependencies, and runs the UI automation against the application.

**MongoDB is not running in Docker.** The application continues to connect to MongoDB Atlas using `MONGODB_URI`.

Docker is optional. You can continue running the application with `npm start` and use the existing Windows Jenkins pipeline. Docker adds another way to run the application and tests; it does not replace those workflows.

## Docker Architecture

When both services are started through Docker Compose:

1. Compose creates a project-specific network.
2. The `blog-app` container starts and connects to MongoDB Atlas.
3. Docker's health check waits until the application responds successfully.
4. The `cypress` service starts after `blog-app` becomes healthy.
5. Cypress accesses the application at `http://blog-app:5000`.
6. Test reports, screenshots, and videos are written to folders mounted from the Windows project directory.

The hostname `blog-app` works between containers because it is the Compose service name registered on the Compose network. Inside the Cypress container, `localhost` would refer to the Cypress container itself, not the application container.

## Docker Files

| File | Purpose |
|---|---|
| `Dockerfile` | Defines the blog application image, based on `node:22-bookworm-slim`. It installs production dependencies and starts the app with `npm start`. |
| `Dockerfile.cypress` | Defines the Cypress runner image, based on `cypress/included:13.17.0`. It installs project dependencies and runs `npx cypress run`. |
| `.dockerignore` | Excludes secrets, local dependencies, Git metadata, Cypress files, and other unnecessary files from the application build context. |
| `Dockerfile.cypress.dockerignore` | Excludes secrets, local dependencies, Git metadata, and previous test artifacts from the Cypress build context while retaining the Cypress tests and configuration. |
| `compose.yaml` | Defines both services, their build instructions, environment configuration, port mapping, health check, dependency condition, network, and report mounts. |
| `.env` | Supplies runtime configuration and secrets. It is read through Compose `env_file` and is not copied into the images. |

The application image installs production dependencies using `npm ci --omit=dev`. The Cypress image installs the project dependencies using `npm ci`, so the test dependencies are available inside the test runner.

## Install and Verify Docker

1. Install Docker Desktop for Windows.
2. Use the WSL 2 backend if prompted and ensure WSL is installed.
3. Start Docker Desktop and wait until the Docker Engine is running.
4. Open CMD and check the installation:

```cmd
docker --version
docker compose version
```

5. Verify that Docker can start a container:

```cmd
docker run hello-world
```

Docker downloads the small `hello-world` image if it is not already present, creates a temporary container, and prints a success message if the engine can run it.

## Initial Docker Setup

1. Clone the repository and open CMD in the project root (the directory containing `compose.yaml`).
2. Create the root `.env` file using the [Environment Configuration](#environment-configuration) section. Use valid MongoDB Atlas details and secrets.
3. Start Docker Desktop and confirm that its engine is running.
4. Validate the Compose configuration:

```cmd
docker compose config
```

This command parses and prints the resolved Compose configuration. It is useful for catching YAML and configuration errors before starting services. The output can contain resolved environment values; redact secrets before sharing it.

## Run the App and Tests Together

This is the recommended one-command workflow for running the application and the full Cypress suite:

```cmd
docker compose up --build --abort-on-container-exit --exit-code-from cypress
```

What happens:

1. `docker compose up` creates and starts the services defined in `compose.yaml`.
2. `--build` builds or rebuilds the images before starting the services.
3. Compose starts `blog-app`.
4. Compose waits for the application's health check to pass. The app connects to MongoDB before it starts listening, so a successful HTTP health check indicates that application startup completed.
5. Compose starts `cypress` after `blog-app` is healthy.
6. Cypress runs headlessly against `http://blog-app:5000`.
7. When Cypress exits, `--abort-on-container-exit` tells Compose to stop the other service.
8. `--exit-code-from cypress` makes the Compose command return the Cypress container's exit code. A successful test run returns `0`; a failed test run returns a non-zero code.

The command runs in the foreground and shows logs from both services. When Cypress finishes, Compose stops the application. The containers remain stopped; this command does not automatically remove them.

## Run the App Separately

To start only the application in the background:

```cmd
docker compose up --build -d blog-app
```

- `up` creates and starts the selected service.
- `--build` builds or rebuilds the image first.
- `-d` runs it in detached mode, returning control to CMD.
- `blog-app` selects the application service.

Open the app in your browser:

```text
http://localhost:5000
```

To view application logs:

```cmd
docker compose logs blog-app
```

To follow logs continuously:

```cmd
docker compose logs -f blog-app
```

Press `Ctrl+C` to stop following the logs. This does not stop the application container.

## Run Cypress Against the Running App

If the `blog-app` service is already running and healthy, execute:

```cmd
docker compose run --build --rm cypress
```

This command:

- Builds the Cypress image if needed.
- Creates a one-off Cypress container.
- Runs `npx cypress run`.
- Removes that one-off container when it exits because of `--rm`.
- Leaves the application service running.

If the application is not running, Compose uses the `depends_on` health condition to start it and wait until it is healthy before running Cypress.

## Reports and Test Artifacts

The Compose file uses bind mounts to make files generated inside the Cypress container available in the Windows project directory.

| Path inside Cypress container | Corresponding project folder |
|---|---|
| `/app/allure-results` | `allure-results/` |
| `/app/cypress/screenshots` | `cypress/screenshots/` |
| `/app/cypress/videos` | `cypress/videos/` |

Because these are bind mounts, the generated files remain in the project folders even after the Cypress container is removed.

## Docker Lifecycle and Inspection Commands

Run these commands from the project root when managing this Compose project.

### View Compose services

List running services:

```cmd
docker compose ps
```

Include stopped containers:

```cmd
docker compose ps -a
```

View logs:

```cmd
docker compose logs blog-app
```

### Stop and start services

Stop the Compose services but keep their containers:

```cmd
docker compose stop
```

Start the existing stopped containers again:

```cmd
docker compose start
```

Stop and remove the Compose containers and the Compose-created network:

```cmd
docker compose down
```

`docker compose down` does not remove the built images, `.env`, source code, report folders on Windows, or MongoDB Atlas data. The current Compose file uses bind mounts for test artifacts and does not define a named volume for them.

### Rebuild after changes

If you change a Dockerfile or files copied into an image, rebuild when starting the service:

```cmd
docker compose up --build
```

The containers run the contents packaged into their images; ordinary source changes on Windows are not automatically copied into an already-built image.

## Docker Storage Concepts

Docker manages images, containers, networks, and volumes as separate resources.

- **Image:** a packaged template used to create containers. This project builds `blog-app` and `blog-cypress` images.
- **Container:** an instance created from an image. A container can be running or stopped. Removing a container does not automatically remove its image.
- **Network:** allows containers to communicate. Compose creates a default project network so the Cypress service can resolve the app using `blog-app`.
- **Bind mount:** maps a folder on the Windows host to a directory inside a container. This project uses bind mounts for Allure results, screenshots, and videos.
- **Named volume:** Docker-managed persistent storage. The current application/Cypress Compose configuration does not use a named volume for reports.

Useful inspection commands:

```cmd
docker images
docker ps
docker ps -a
docker network ls
docker volume ls
docker system df
```

| Command | What it shows |
|---|---|
| `docker images` | Images stored locally. |
| `docker ps` | Currently running containers. |
| `docker ps -a` | Running and stopped containers. |
| `docker network ls` | Docker networks. |
| `docker volume ls` | Named Docker volumes. |
| `docker system df` | Disk usage by images, containers, volumes, and build cache. |

### Remove containers and images

Remove a stopped standalone container:

```cmd
docker rm container_name
```

Force-stop and remove a running standalone container:

```cmd
docker rm -f container_name
```

Remove all stopped containers (Docker asks for confirmation):

```cmd
docker container prune
```

Remove an image:

```cmd
docker rmi image_name
```

Removing a container does not remove its image. Removing an image may mean Docker has to rebuild or download it again before the next run. These cleanup commands are not required just to stop Docker.

## Stop Docker Desktop and WSL2

When finished, quit Docker Desktop from its system-tray menu. If you also want to shut down the WSL 2 virtual machine, run this in CMD:

```cmd
wsl --shutdown
```

This shuts down running WSL distributions and the WSL2 virtual machine, releasing memory used by that environment. It does not delete Docker images, containers, volumes, or project files. Start Docker Desktop again before running Docker commands.

## Docker Troubleshooting

| Problem | What to check |
|---|---|
| Docker commands say the engine is unavailable | Start Docker Desktop and wait for the engine to finish starting. |
| Port `5000` is already allocated | Another local app or container may be using the port. Stop it, or change the host-side port mapping in `compose.yaml`. |
| `blog-app` is unhealthy | Check `docker compose logs blog-app`. Verify `.env`, `MONGODB_URI`, and MongoDB Atlas connectivity. |
| Cypress cannot reach the application | In Compose, the Cypress base URL must be `http://blog-app:5000`. `localhost` inside Cypress refers to the Cypress container itself. |
| Changes are missing from the container | Rebuild with `docker compose up --build ...`; the image contains the files copied during its build. |
| Test artifacts are not visible on Windows | Check that the bind-mounted host folders exist and that the Compose volume paths are correct. |

---

## Commonly Used Commands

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

---

## Dependency Management

- The project dependencies and their resolved versions are recorded in `package-lock.json`.
- Use `npm ci` to install dependencies from the lockfile. This is the preferred reproducible install for automation and clean setups.
- The application Docker image installs production dependencies with `npm ci --omit=dev`.
- The Cypress Docker image installs all project dependencies with `npm ci`.

## Project Background and Purpose

This project started from a Node.js blog tutorial and has been extended and enhanced with:

- Custom features and refinements to the blog application.
- A complete Cypress UI automation suite implemented using BDD Cucumber.
- Page Object Model-based test architecture.
- Reusable step definitions and test utilities for realistic SDET practice.
- Dockerized application and Cypress test execution.

The project is intended for:

- Learning full-stack web development using Node.js, Express, and MongoDB.
- Practicing QA/SDET automation using a real-world application.
- Demonstrating Cypress, Cucumber (BDD), Jenkins automation, reporting, and containerization in a production-like setup.
