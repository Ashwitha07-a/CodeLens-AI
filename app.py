
import os

from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from openai import OpenAI

from analyzer.code_analyzer import analyze_code
from database.db import (
    initialize_database,
    save_review,
    get_all_reviews
)

# Load environment variables
load_dotenv()

# Initialize Flask
app = Flask(__name__)

# Initialize database
initialize_database()

# Initialize OpenAI client
api_key = os.getenv("OPENAI_API_KEY")
client = OpenAI(api_key=api_key) if api_key else None


# -------------------------------
# HOME PAGE
# -------------------------------

@app.route("/")
def home():
    return render_template("index.html")


# -------------------------------
# CODE ANALYSIS
# -------------------------------

@app.route("/analyze", methods=["POST"])
def analyze():

    data = request.get_json(silent=True) or {}
    code = data.get("code", "")

    if not isinstance(code, str) or not code.strip():
        return jsonify({
            "status": "error",
            "message": "Please enter Python code."
        }), 400

    if len(code) > 50000:
        return jsonify({
            "status": "error",
            "message": "Code is too large."
        }), 413

    # Run static code analysis
    result = analyze_code(code)

    # Calculate quality score
    score = 100

    for issue in result.get("issues", []):

        if issue.get("severity") == "High":
            score -= 20

        elif issue.get("severity") == "Medium":
            score -= 10

        else:
            score -= 5

    if result.get("syntax_error"):
        score = 0

    score = max(0, score)

    # Save valid analysis to SQLite
    if result.get("status") == "success":
        save_review(code, result, score)

    return jsonify(result)


# -------------------------------
# AI CODE REVIEW
# -------------------------------

@app.route("/ai-review", methods=["POST"])
def ai_review():

    data = request.get_json(silent=True) or {}
    code = data.get("code", "")

    if not isinstance(code, str) or not code.strip():
        return jsonify({
            "status": "error",
            "message": "Please enter Python code."
        }), 400

    if len(code) > 20000:
        return jsonify({
            "status": "error",
            "message": "Code is too large for AI review."
        }), 413

    if client is None:
        return jsonify({
            "status": "error",
            "message": "AI API key is not configured. Please configure it in your .env file."
        }), 503

    try:

        response = client.responses.create(
            model="gpt-4.1-mini",

            instructions=(
                "You are CodeLens AI, a helpful Python code reviewer. "
                "Explain code clearly, identify potential bugs, and suggest "
                "readability and maintainability improvements. "
                "Do not claim that static review guarantees security."
            ),

            input=code
        )

        return jsonify({
            "status": "success",
            "review": response.output_text
        })

    except Exception:

        app.logger.exception("AI review failed")

        return jsonify({
            "status": "error",
            "message": "AI review could not be completed. Check your API configuration and try again."
        }), 500


# -------------------------------
# RESULTS PAGE
# -------------------------------

@app.route("/results")
def results():
    return render_template("results.html")


# -------------------------------
# REVIEW HISTORY
# -------------------------------

@app.route("/history")
def history():

    reviews = get_all_reviews()

    return render_template(
        "history.html",
        reviews=reviews
    )


# -------------------------------
# RUN APPLICATION
# -------------------------------

if __name__ == "__main__":
    app.run(debug=True)
