
#!/usr/bin/env bash
# =============================================================================
# Run Cypress feature files sequentially in headless Electron
# Cypress closes after each feature file and starts fresh for the next
# =============================================================================

# Dynamically resolve the project root from this script's location
WORKSPACE_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

SPECS=(
    "cypress/e2e/guest user/home/home.feature"
    "cypress/e2e/standard user/standardUser.feature"
    "cypress/e2e/admin user/adminUser.feature"
)

cd "$WORKSPACE_ROOT" || exit 1

OVERALL_SUCCESS=0

for SPEC in "${SPECS[@]}"; do
    echo "=============================================="
    echo "Running: $SPEC"
    echo "=============================================="

    if npx cypress run --spec "$SPEC" --browser electron --headless; then
        echo "PASSED: $SPEC"
    else
        EXIT_CODE=$?
        echo "FAILED: $SPEC (exit code: $EXIT_CODE)"
        OVERALL_SUCCESS=1
    fi

    echo
done

echo "=============================================="

if [ "$OVERALL_SUCCESS" -eq 0 ]; then
    echo "ALL TESTS PASSED"
    exit 0
else
    echo "SOME TESTS FAILED"
    exit 1
fi
