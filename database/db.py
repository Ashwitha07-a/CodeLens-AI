
import sqlite3
import os

DATABASE_FOLDER = os.path.dirname(os.path.abspath(__file__))
DATABASE_PATH = os.path.join(DATABASE_FOLDER, "codelens.db")


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():

    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS review_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT NOT NULL,
            quality_score INTEGER NOT NULL,
            total_lines INTEGER DEFAULT 0,
            functions INTEGER DEFAULT 0,
            classes INTEGER DEFAULT 0,
            imports INTEGER DEFAULT 0,
            issues TEXT DEFAULT '[]',
            suggestions TEXT DEFAULT '[]',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


def save_review(code, result, score):

    connection = get_connection()

    connection.execute("""
        INSERT INTO review_history (
            code,
            quality_score,
            total_lines,
            functions,
            classes,
            imports,
            issues,
            suggestions
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        code,
        score,
        result.get("total_lines", 0),
        result.get("functions", 0),
        result.get("classes", 0),
        result.get("imports", 0),
        __import__("json").dumps(result.get("issues", [])),
        __import__("json").dumps(result.get("suggestions", []))
    ))

    connection.commit()
    connection.close()


def get_all_reviews():

    connection = get_connection()

    reviews = connection.execute("""
        SELECT id, quality_score, total_lines, created_at
        FROM review_history
        ORDER BY id DESC
    """).fetchall()

    connection.close()

    return reviews
