const { defineConfig } = require("cypress");
const createBundler = require("@bahmutov/cypress-esbuild-preprocessor");
const { addCucumberPreprocessorPlugin } = require("@badeball/cypress-cucumber-preprocessor");
const { createEsbuildPlugin } = require("@badeball/cypress-cucumber-preprocessor/esbuild");
const allureWriter = require('@shelex/cypress-allure-plugin/writer');
// const fs = require("fs");
// const path = require("path");
require("dotenv").config();


const { seedPosts } = require("./testDataUtilityScripts/createMultiplePosts");

module.exports = defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || "http://localhost:5000",
    // baseUrl: "http://localhost:5000",

    specPattern: "**/*.feature",

    async setupNodeEvents(on, config) {

      //Register allure plugin
      allureWriter(on, config);

      // Task to run a script to create blog posts in DB
      on("task", {
        createMultiplePosts() {
          return seedPosts();
        },
      });

      // // Task to read ADMIN_REGISTRATION_SECRET from .env file
      // on("task", {
      //   readEnvSecret() {
      //     try {
      //       const envPath = path.resolve(__dirname, ".env");
      //       const envContent = fs.readFileSync(envPath, "utf8");
      //       const envMatch = envContent.match(/^ADMIN_REGISTRATION_SECRET=(.*)$/m);
      //       return envMatch ? envMatch[1].trim() : null;
      //     } catch (e) {
      //       return null;
      //     }
      //   },
      // });

      // Task to read ADMIN_REGISTRATION_SECRET
      on("task", {
        readEnvSecret() {
          return process.env.ADMIN_REGISTRATION_SECRET || null;
        },
      });

      // Register cucumber
      await addCucumberPreprocessorPlugin(on, config);

      // Register esbuild
      on(
        "file:preprocessor",
        createBundler({
          plugins: [createEsbuildPlugin(config)],
        })
      );

      //path of step definitions
      config.env.stepDefinitions = [
        "cypress/e2e/shared-step-definitions/**/*.steps.js",
        "cypress/e2e/**/*.steps.js",
        "cypress/support/step_definitions/**/*.steps.js"
      ];

      return config;
    },
    env: {
      allureReuseAfterSpec: true,
      allure: true,
      SKIP_WAITS: true
    }

  },
});
