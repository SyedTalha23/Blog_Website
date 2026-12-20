#!/usr/bin/env bash
# =============================================================================
# Run Cypress feature files sequentially in headless Chrome
# Cypress closes after each feature file and starts fresh for the next
# =============================================================================

set -e

WORKSPACE_ROOT="/c/Workspace/Blog Website with Cypress Web Automation/Blog_Website"

SPECS=(
    "cypress/e2e/guest user/home/home.feature"
    "cypress/e2e/standard user/standardUser.feature"
    "cypress/e2e/admin user/adminUser.feature"
)

cd "$WORKSPACE_ROOT"

OVERALL_SUCCESS=0

for SPEC in "${SPECS[@]}"; do
    echo "=============================================="
    echo "Running: $SPEC"
    echo "=============================================="

    npx cypress run --spec "$SPEC" --browser chrome --headless
    EXIT_CODE=$?

    if [ $EXIT_CODE -eq 0 ]; then
        echo "PASSED: $SPEC"
    else
        echo "FAILED: $SPEC (exit code: $EXIT_CODE)"
        OVERALL_SUCCESS=1
    fi

    # npx cypress run exits automatically after each spec,
    # so the next iteration starts a fresh Cypress instance.
done

echo "=============================================="
if [ $OVERALL_SUCCESS -eq 0 ]; then
    echo "ALL TESTS PASSED"
    exit 0
else
    echo "SOME TESTS FAILED"
    exit 1
fi