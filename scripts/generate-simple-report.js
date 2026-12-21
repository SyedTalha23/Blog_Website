
const fs = require("fs");
const path = require("path");

const resultsDir = path.join(__dirname, "..", "allure-results");
const outputFile = path.join(__dirname, "..", "simple-report.html");

function escapeHtml(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function formatDuration(milliseconds) {
    if (!Number.isFinite(milliseconds) || milliseconds < 0) {
        return "N/A";
    }

    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return minutes > 0
        ? `${minutes}m ${remainingSeconds}s`
        : `${seconds}s`;
}

function formatDate(timestamp) {
    return timestamp
        ? new Date(timestamp).toLocaleString()
        : "N/A";
}

let results = [];

if (fs.existsSync(resultsDir)) {
    const files = fs.readdirSync(resultsDir)
        .filter(file => file.endsWith("-result.json"));

    for (const file of files) {
        try {
            const result = JSON.parse(
                fs.readFileSync(path.join(resultsDir, file), "utf8")
            );

            if (result.name && result.status) {
                results.push(result);
            }
        } catch (error) {
            console.warn(`Could not read ${file}: ${error.message}`);
        }
    }
}

results.sort((a, b) => (a.start || 0) - (b.start || 0));

const total = results.length;

const counts = {
    passed: 0,
    failed: 0,
    broken: 0,
    skipped: 0,
    unknown: 0
};

results.forEach(result => {
    const status = counts.hasOwnProperty(result.status)
        ? result.status
        : "unknown";

    counts[status]++;
});

const timestamps = results
    .flatMap(result => [result.start, result.stop])
    .filter(timestamp => Number.isFinite(timestamp));

const startTime = timestamps.length ? Math.min(...timestamps) : null;
const endTime = timestamps.length ? Math.max(...timestamps) : null;

const totalDuration = startTime !== null && endTime !== null
    ? endTime - startTime
    : 0;

// Group test results by feature.
const featureStats = {};

results.forEach(result => {
    const feature = result.labels?.find(
        label => label.name === "feature"
    )?.value || "Uncategorized";

    const status = counts.hasOwnProperty(result.status)
        ? result.status
        : "unknown";

    if (!featureStats[feature]) {
        featureStats[feature] = {
            total: 0,
            passed: 0,
            failed: 0,
            broken: 0,
            skipped: 0,
            unknown: 0
        };
    }

    featureStats[feature].total++;
    featureStats[feature][status]++;
});

// Generate feature summary rows.
const featureSummaryRows = Object.entries(featureStats)
    .map(([feature, stats]) => `
        <tr>
            <td><strong>${escapeHtml(feature)}</strong></td>
            <td>${stats.total}</td>
            <td class="passed-color">${stats.passed}</td>
            <td class="failed-color">${stats.failed}</td>
            <td class="broken-color">${stats.broken}</td>
            <td class="skipped-color">${stats.skipped}</td>
            <td>${stats.unknown}</td>
        </tr>
    `).join("");

// Generate individual test case rows.
const testRows = results.map(result => {
    const status = counts.hasOwnProperty(result.status)
        ? result.status
        : "unknown";

    const duration = result.start && result.stop
        ? formatDuration(result.stop - result.start)
        : "N/A";

    const feature = result.labels?.find(
        label => label.name === "feature"
    )?.value || "Uncategorized";

    const details = result.statusDetails?.message
        ? `<p class="details">${escapeHtml(result.statusDetails.message)}</p>`
        : "";

    return `
        <tr>
            <td>${escapeHtml(feature)}</td>
            <td>
                <strong>${escapeHtml(result.name)}</strong>
                ${details}
            </td>
            <td>
                <span class="status ${status}">
                    ${escapeHtml(status.toUpperCase())}
                </span>
            </td>
            <td>${duration}</td>
        </tr>
    `;
}).join("");

const generatedAt = new Date().toLocaleString();

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Cypress Test Execution Report</title>

<style>
    * {
        box-sizing: border-box;
    }

    body {
        margin: 0;
        padding: 35px 15px;
        background: #f4f6f9;
        color: #263445;
        font-family: Arial, Helvetica, sans-serif;
    }

    .container {
        max-width: 900px;
        margin: auto;
        background: #ffffff;
        padding: 30px;
        border-radius: 10px;
    }

    h1 {
        margin: 0 0 8px;
        font-size: 25px;
    }

    .subtitle {
        color: #718096;
        font-size: 13px;
        margin-bottom: 25px;
    }

    .summary {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 10px;
        margin-bottom: 25px;
    }

    .summary-card {
        padding: 15px 8px;
        background: #f7f9fc;
        border: 1px solid #e8edf3;
        border-radius: 7px;
        text-align: center;
    }

    .summary-card .number {
        font-size: 25px;
        font-weight: bold;
        margin-bottom: 5px;
    }

    .summary-card .label {
        color: #718096;
        font-size: 11px;
        text-transform: uppercase;
    }

    .passed-color { color: #159957; }
    .failed-color { color: #dc3545; }
    .broken-color { color: #d97706; }
    .skipped-color { color: #64748b; }

    .metadata {
        padding: 15px;
        background: #f7f9fc;
        border-radius: 7px;
        margin-bottom: 25px;
        font-size: 13px;
        line-height: 1.9;
    }

    h2 {
        font-size: 18px;
        margin-bottom: 15px;
        margin-top: 25px;
    }

    table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
    }

    th, td {
        padding: 13px 10px;
        text-align: left;
        border-bottom: 1px solid #edf0f4;
    }

    th {
        color: #718096;
        font-size: 11px;
        text-transform: uppercase;
        background: #f7f9fc;
    }

    .status {
        display: inline-block;
        padding: 5px 8px;
        border-radius: 4px;
        font-size: 10px;
        font-weight: bold;
    }

    .status.passed {
        background: #e6f7ee;
        color: #159957;
    }

    .status.failed {
        background: #fdeaea;
        color: #dc3545;
    }

    .status.broken {
        background: #fff4df;
        color: #b7791f;
    }

    .status.skipped,
    .status.unknown {
        background: #edf0f4;
        color: #64748b;
    }

    .details {
        margin: 6px 0 0;
        color: #dc3545;
        font-size: 12px;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }

    .empty {
        padding: 20px;
        text-align: center;
        color: #718096;
    }

    @media (max-width: 600px) {
        .container {
            padding: 18px;
        }

        .summary {
            grid-template-columns: repeat(2, 1fr);
        }

        table {
            font-size: 11px;
        }

        th, td {
            padding: 9px 6px;
        }
    }
</style>
</head>

<body>
<div class="container">

    <h1>Cypress Test Execution Report</h1>
    <div class="subtitle">Automated test execution summary</div>

    <div class="summary">
        <div class="summary-card">
            <div class="number">${total}</div>
            <div class="label">Total</div>
        </div>

        <div class="summary-card">
            <div class="number passed-color">${counts.passed}</div>
            <div class="label">Passed</div>
        </div>

        <div class="summary-card">
            <div class="number failed-color">${counts.failed}</div>
            <div class="label">Failed</div>
        </div>

        <div class="summary-card">
            <div class="number broken-color">${counts.broken}</div>
            <div class="label">Broken</div>
        </div>

        <div class="summary-card">
            <div class="number skipped-color">${counts.skipped}</div>
            <div class="label">Skipped</div>
        </div>
    </div>

    <div class="metadata">
        <strong>Execution Start:</strong> ${formatDate(startTime)}<br>
        <strong>Execution End:</strong> ${formatDate(endTime)}<br>
        <strong>Total Execution Duration:</strong> ${formatDuration(totalDuration)}<br>
        <strong>Report Generated:</strong> ${generatedAt}
    </div>

    <h2>Feature Execution Summary</h2>

    ${Object.keys(featureStats).length > 0 ? `
        <table>
            <thead>
                <tr>
                    <th>Feature</th>
                    <th>Total</th>
                    <th>Passed</th>
                    <th>Failed</th>
                    <th>Broken</th>
                    <th>Skipped</th>
                    <th>Unknown</th>
                </tr>
            </thead>
            <tbody>
                ${featureSummaryRows}
            </tbody>
        </table>
    ` : `
        <div class="empty">No feature results found.</div>
    `}

    <h2>Test Case Details</h2>

    ${total > 0 ? `
        <table>
            <thead>
                <tr>
                    <th>Feature</th>
                    <th>Test Scenario</th>
                    <th>Status</th>
                    <th>Duration</th>
                </tr>
            </thead>
            <tbody>
                ${testRows}
            </tbody>
        </table>
    ` : `
        <div class="empty">
            No Allure test results were found.
        </div>
    `}

</div>
</body>
</html>`;

fs.writeFileSync(outputFile, html, "utf8");

console.log(`Simple HTML report generated: ${outputFile}`);
console.log(`Total: ${total}, Passed: ${counts.passed}, Failed: ${counts.failed}, Broken: ${counts.broken}, Skipped: ${counts.skipped}`);
