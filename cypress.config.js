const { defineConfig } = require("cypress");
const createBundler = require("@bahmutov/cypress-esbuild-preprocessor");
const { addCucumberPreprocessorPlugin } = require("@badeball/cypress-cucumber-preprocessor");
const { createEsbuildPlugin } = require("@badeball/cypress-cucumber-preprocessor/esbuild");
const { seedPosts } = require("./testDataUtilityScripts/createMultiplePosts");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://localhost:5000",

    specPattern: "**/*.feature",

    async setupNodeEvents(on, config) {

      // Task to run a script to create blog posts in DB
      on("task", {
        createMultiplePosts() {
          return seedPosts();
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
      config.env.stepDefinitions = config.env.stepDefinitions = [
        "cypress/e2e/shared-step-definitions/**/*.steps.js",
        "cypress/e2e/**/*.steps.js",
        "cypress/support/step_definitions/**/*.steps.js"
      ];

      return config;
    },
  },
});
