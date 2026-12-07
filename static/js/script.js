
const codeInput = document.getElementById("codeInput");

function updateEditorStats() {
    const code = codeInput.value;

    const lines = code.length === 0 ? 0 : code.split("\n").length;

    document.getElementById("lineCount").textContent =
        "Lines: " + lines;

    document.getElementById("charCount").textContent =
        "Characters: " + code.length;
}

function loadSample() {
    codeInput.value = `def calculate_average(numbers):
    total = sum(numbers)
    average = total / len(numbers)
    return average

marks = [80, 90, 75, 85]
result = calculate_average(marks)

print("Average:", result)`;

    updateEditorStats();

    document.getElementById("editorMessage").textContent =
        "Sample Python code loaded successfully.";
}

function clearEditor() {
    codeInput.value = "";
    updateEditorStats();

    document.getElementById("editorMessage").textContent =
        "Editor cleared.";
}

async function prepareAnalysis() {
    const code = codeInput.value.trim();
    const message = document.getElementById("editorMessage");
    const button = document.querySelector(".analyze-button");

    if (!code) {
        message.textContent = "Please enter some Python code first.";
        return;
    }

    button.disabled = true;
    button.textContent = "Analyzing...";
    message.textContent = "Analyzing your Python code...";

    try {
        const response = await fetch("/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ code: code })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Analysis failed.");
        }

        sessionStorage.setItem("codeAnalysis", JSON.stringify(result));
        sessionStorage.setItem("originalCode", code);
        window.location.href = "/results";

    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Analyze Code →";
    }
}

codeInput.addEventListener("input", updateEditorStats);

updateEditorStats();
