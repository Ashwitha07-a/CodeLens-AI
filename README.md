
# CodeLens AI – AI Code Review Assistant

CodeLens AI is a web-based Python code review assistant that analyzes source code, identifies potential issues, provides improvement suggestions, and generates AI-powered code reviews.

## Features

- Python static code analysis
- Syntax error detection
- Code quality score
- Potential issue identification
- Code improvement suggestions
- AI-powered code review
- Downloadable analysis reports
- SQLite-based review history
- Simple and responsive web interface

## Technologies Used

- Python
- Flask
- HTML
- CSS
- JavaScript
- SQLite
- Python AST
- OpenAI API

## Project Structure

```text
CodeLens-AI/
├── analyzer/
├── database/
├── reports/
├── static/
│   ├── css/
│   └── js/
├── templates/
├── tests/
├── app.py
├── requirements.txt
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd CodeLens-AI
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

### 3. Activate the environment

Windows:

```bash
venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure your API key

Create a `.env` file in the project root:

```env
OPENAI_API_KEY=your_api_key_here
```

Keep this file private. Never commit your API key.

### 6. Run the application

```bash
python app.py
```

Open this address in your browser:

```text
http://127.0.0.1:5000/
```

## How It Works

1. Paste Python code into the editor.
2. Click Analyze Code.
3. View the analysis results and quality score.
4. Get improvement suggestions.
5. Request an AI-powered review.
6. Download the report.
7. View previous analyses in Review History.

## Important Note

CodeLens AI provides static analysis and AI-generated suggestions. Its findings are not a guarantee that code is free from bugs or security vulnerabilities.

## Author

Developed as a Python and AI web development project.
