
import ast


def analyze_code(code):
    results = {
        "status": "success",
        "syntax_error": None,
        "total_lines": len(code.splitlines()),
        "functions": 0,
        "classes": 0,
        "imports": 0,
        "issues": [],
        "suggestions": []
    }

    # Step 1: Check syntax and parse Python code
    try:
        tree = ast.parse(code)
    except SyntaxError as error:
        results["status"] = "error"
        results["syntax_error"] = {
            "message": error.msg,
            "line": error.lineno
        }
        return results

    # Step 2: Analyze code structure
    results["functions"] = sum(
        isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
        for node in ast.walk(tree)
    )

    results["classes"] = sum(
        isinstance(node, ast.ClassDef)
        for node in ast.walk(tree)
    )

    results["imports"] = sum(
        isinstance(node, (ast.Import, ast.ImportFrom))
        for node in ast.walk(tree)
    )

    # Step 3: Find basic code issues
    for node in ast.walk(tree):

        # Detect print statements
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id == "print":
                results["suggestions"].append({
                    "line": node.lineno,
                    "message": "Consider using a logging framework for application logging."
                })

        # Detect broad exception handling
        if isinstance(node, ast.ExceptHandler):
            if node.type is None:
                results["issues"].append({
                    "line": node.lineno,
                    "severity": "Medium",
                    "message": "Bare except clause detected.",
                    "suggestion": "Catch a specific exception instead."
                })

        # Detect mutable default arguments
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            for default in node.args.defaults:
                if isinstance(default, (ast.List, ast.Dict, ast.Set)):
                    results["issues"].append({
                        "line": node.lineno,
                        "severity": "Medium",
                        "message": "Mutable default argument detected.",
                        "suggestion": "Use None as the default and create the object inside the function."
                    })

        # Detect potentially unsafe eval usage
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id == "eval":
                results["issues"].append({
                    "line": node.lineno,
                    "severity": "High",
                    "message": "Use of eval() detected.",
                    "suggestion": "Avoid evaluating untrusted input with eval()."
                })

    # Step 4: General suggestions
    if results["functions"] == 0:
        results["suggestions"].append({
            "line": 1,
            "message": "Consider organizing reusable logic into functions."
        })

    if results["total_lines"] > 300:
        results["suggestions"].append({
            "line": 1,
            "message": "Consider splitting this large file into smaller modules."
        })

    results["summary"] = (
        "Code analysis completed successfully."
    )

    return results
