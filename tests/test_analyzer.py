
from analyzer.code_analyzer import analyze_code


sample_code = """
def calculate_average(numbers):
    total = sum(numbers)
    average = total / len(numbers)
    return average

marks = [80, 90, 75, 85]
result = calculate_average(marks)

print(result)
"""


result = analyze_code(sample_code)

print("\n===== CODELENS AI ANALYSIS =====")

print("Status:", result["status"])
print("Total Lines:", result["total_lines"])
print("Functions:", result["functions"])
print("Classes:", result["classes"])
print("Imports:", result["imports"])

print("\nIssues:")
for issue in result["issues"]:
    print(issue)

print("\nSuggestions:")
for suggestion in result["suggestions"]:
    print(suggestion)

print("\nSummary:", result.get("summary"))
