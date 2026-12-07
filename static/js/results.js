
const storedResult = sessionStorage.getItem("codeAnalysis");

if (!storedResult) {
    window.location.href = "/";
} else {

    const result = JSON.parse(storedResult);

    // 1. Display analysis summary
    document.getElementById("resultSummary").textContent =
        result.syntax_error
            ? `Syntax error on line ${result.syntax_error.line}: ${result.syntax_error.message}`
            : result.summary || "Analysis completed successfully.";

    // 2. Display code statistics
    document.getElementById("totalLines").textContent =
        result.total_lines ?? 0;

    document.getElementById("totalFunctions").textContent =
        result.functions ?? 0;

    document.getElementById("totalClasses").textContent =
        result.classes ?? 0;

    document.getElementById("totalImports").textContent =
        result.imports ?? 0;

    const issuesList = document.getElementById("issuesList");
    const suggestionsList = document.getElementById("suggestionsList");

    // 3. Create issue cards
    function addIssue(issue) {

        const card = document.createElement("div");
        card.className = "result-item";

        const severity = document.createElement("span");

        const severityLevel = issue.severity || "Medium";

        severity.className =
            "severity-badge " + severityLevel.toLowerCase();

        severity.textContent = severityLevel;

        const message = document.createElement("p");

        message.textContent =
            `Line ${issue.line}: ${issue.message}`;

        const suggestion = document.createElement("p");

        suggestion.className = "fix-text";

        suggestion.textContent =
            "Suggested fix: " + (issue.suggestion || "Review this issue.");

        card.appendChild(severity);
        card.appendChild(message);
        card.appendChild(suggestion);

        issuesList.appendChild(card);
    }

    // 4. Display syntax errors
    if (result.syntax_error) {

        addIssue({
            severity: "High",
            line: result.syntax_error.line,
            message: result.syntax_error.message,
            suggestion: "Check the Python syntax on this line."
        });
    }

    // 5. Display detected issues
    if (result.issues && result.issues.length > 0) {
        result.issues.forEach(addIssue);
    }

    if (issuesList.children.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent =
            "No issues detected by the current checks.";

        issuesList.appendChild(message);
    }

    // 6. Display improvement suggestions
    if (result.suggestions && result.suggestions.length > 0) {

        result.suggestions.forEach(item => {

            const card = document.createElement("div");

            card.className = "result-item suggestion-card";

            card.textContent =
                `Line ${item.line}: ${item.message}`;

            suggestionsList.appendChild(card);
        });

    } else {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent = "No additional suggestions.";

        suggestionsList.appendChild(message);
    }

    // 7. Calculate quality score
    const issues = result.issues || [];

    let score = 100;

    issues.forEach(issue => {

        if (issue.severity === "High") {
            score -= 20;
        } else if (issue.severity === "Medium") {
            score -= 10;
        } else {
            score -= 5;
        }
    });

    if (result.syntax_error) {
        score = 0;
    }

    score = Math.max(0, score);

    document.getElementById("qualityScore").textContent =
        score + "/100";

    document.getElementById("qualityBar").style.width =
        score + "%";


    // 8. Download analysis report
    function downloadReport() {

        const suggestions = result.suggestions || [];

        const displayedScore =
            document.getElementById("qualityScore").textContent;

        let report = `
========================================
             CodeLens AI
          CODE ANALYSIS REPORT
========================================

SUMMARY
----------------------------------------
${result.syntax_error
    ? `Syntax error on line ${result.syntax_error.line}: ${result.syntax_error.message}`
    : result.summary || "Analysis completed."}

CODE QUALITY SCORE
----------------------------------------
${displayedScore}

CODE STATISTICS
----------------------------------------
Total Lines: ${result.total_lines ?? 0}
Functions: ${result.functions ?? 0}
Classes: ${result.classes ?? 0}
Imports: ${result.imports ?? 0}

POTENTIAL ISSUES
----------------------------------------
`;

        // Add syntax error to report
        if (result.syntax_error) {

            report += `
Severity: High
Line: ${result.syntax_error.line}
Issue: ${result.syntax_error.message}
Suggested Fix: Check the Python syntax on this line.
----------------------------------------
`;
        }

        // Add other detected issues
        if (issues.length > 0) {

            issues.forEach(issue => {

                report += `
Severity: ${issue.severity}
Line: ${issue.line}
Issue: ${issue.message}
Suggested Fix: ${issue.suggestion}
----------------------------------------
`;
            });

        } else if (!result.syntax_error) {

            report += "No issues detected by the current checks.\n";
        }

        // Add improvement suggestions
        report += `
IMPROVEMENT SUGGESTIONS
----------------------------------------
`;

        if (suggestions.length > 0) {

            suggestions.forEach(item => {

                report +=
                    `Line ${item.line}: ${item.message}\n`;
            });

        } else {

            report += "No additional suggestions.\n";
        }

        report += `
========================================
Generated by CodeLens AI
========================================
`;

        // Generate downloadable text file
        const blob = new Blob(
            [report],
            { type: "text/plain;charset=utf-8" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = "CodeLens_AI_Analysis_Report.txt";

        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    }

// AI CODE REVIEW

async function getAIReview() {

    const button = document.getElementById("aiReviewButton");
    const status = document.getElementById("aiReviewStatus");
    const reviewBox = document.getElementById("aiReviewResult");

    const storedCode = sessionStorage.getItem("originalCode");

    if (!storedCode) {
        status.textContent = "Original code not found. Please return to the editor and analyze again.";
        return;
    }

    button.disabled = true;
    button.textContent = "✨ Reviewing Code...";

    status.textContent = "CodeLens AI is reviewing your code...";
    reviewBox.textContent = "";

    try {

        const response = await fetch("/ai-review", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                code: storedCode
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "AI review failed.");
        }

        reviewBox.textContent = result.review;
        status.textContent = "AI review completed successfully!";

    } catch (error) {

        status.textContent = error.message;

    } finally {

        button.disabled = false;
        button.textContent = "✨ Generate AI Review";
    }
}

    // Make function available to the HTML button
    window.downloadReport = downloadReport;
}
