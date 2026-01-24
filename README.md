# Blog Website (Node.js & MongoDB)

A simple blog website built using Node.js, Express, MongoDB, and EJS.
This project supports admin users, normal users, authentication, CRUD operations for posts, and basic pagination and search.

---

## Features

- Admin and Normal User roles
- JWT-based authentication using cookies
- Create, edit, delete blog posts
- Pagination and search functionality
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

---

## Project Structure (High Level)

- server/ – Backend logic (routes, models, config)
- views/ – EJS templates and layouts
- public/ – Static assets (CSS, JS, images)
- testDataUtilityScripts/ – Scripts for creating/deleting test data

---

## Environment Variables

Create a `.env` file in the root directory with the following values:

PORT=5000  
MONGODB_URI=your_mongodb_connection_string  
JWT_SECRET=your_jwt_secret  
SESSION_SECRET=your_session_secret  
ADMIN_REGISTRATION_SECRET=admin_reg_secret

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

(Similar scripts exist for creating and deleting admin and normal users.)

---

## Notes

This project started from a Node.js blog tutorial and has been extended by me with custom features and improvements.
This project is intended for:
- Learning full stack web development using Node.js
- QA / SDET automation practice using a real-world application
