const codeInput = document.getElementById("codeInput");
const lineCount = document.getElementById("lineCount");
const charCount = document.getElementById("charCount");
const editorMessage = document.getElementById("editorMessage");

function updateEditorCounts() {
    const code = codeInput.value;
    lineCount.textContent = `Lines: ${code ? code.split("\n").length : 0}`;
    charCount.textContent = `Characters: ${code.length}`;
}

function loadSample() {
    codeInput.value = `def greet(name):
    message = f"Hello, {name}!"
    return message


print(greet("CodeLens"))`;
    updateEditorCounts();
    editorMessage.textContent = "Sample code loaded and ready for review.";
    codeInput.focus();
}

function clearEditor() {
    codeInput.value = "";
    updateEditorCounts();
    editorMessage.textContent = "Editor cleared. Paste your Python code to get started.";
    codeInput.focus();
}

function prepareAnalysis() {
    if (!codeInput.value.trim()) {
        editorMessage.textContent = "Paste your Python code before starting the analysis.";
        codeInput.focus();
        return;
    }

    editorMessage.textContent = "Your code is ready for analysis.";
}

codeInput.addEventListener("input", updateEditorCounts);
