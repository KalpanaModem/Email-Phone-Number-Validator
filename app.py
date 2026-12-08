
from flask import Flask, render_template, request, jsonify
import sqlite3
from pathlib import Path

app = Flask(__name__)

DB = Path(__file__).with_name("contacts.db")


# Database connection
def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn


# Create database table
def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS contacts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                phone TEXT NOT NULL
            )
        """)


# Email validation using string methods
def validate_email(email):
    email = email.strip().lower()

    if email.count("@") != 1:
        return False

    if any(ch.isspace() for ch in email):
        return False

    username, domain = email.split("@")

    if not username or not domain:
        return False

    if "." not in domain or ".." in email:
        return False

    if username.startswith(".") or username.endswith("."):
        return False

    allowed = "abcdefghijklmnopqrstuvwxyz0123456789._+-"

    if not all(ch in allowed for ch in username):
        return False

    for part in domain.split("."):
        if not part:
            return False

        if part.startswith("-") or part.endswith("-"):
            return False

        if not all(ch in "abcdefghijklmnopqrstuvwxyz0123456789-"
                   for ch in part):
            return False

    extension = domain.split(".")[-1]

    if len(extension) < 2 or not extension.isalpha():
        return False

    return True


# Indian mobile number validation
def validate_phone(phone):
    phone = phone.strip()

    return (
        len(phone) == 10
        and phone.isascii()
        and phone.isdigit()
        and phone[0] in "6789"
    )


# Home page
@app.route("/")
def home():
    return render_template("index.html")


# Validate email API
@app.route("/validate-email", methods=["POST"])
def check_email():
    data = request.get_json()
    email = data.get("email", "")

    valid = validate_email(email)

    return jsonify({
        "valid": valid,
        "message": "Valid email address!" if valid
        else "Invalid email address!"
    })


# Validate phone API
@app.route("/validate-phone", methods=["POST"])
def check_phone():
    data = request.get_json()
    phone = data.get("phone", "")

    valid = validate_phone(phone)

    return jsonify({
        "valid": valid,
        "message": "Valid phone number!" if valid
        else "Invalid phone number!"
    })


# Add contact
@app.route("/contacts", methods=["POST"])
def add_contact():
    data = request.get_json()

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    phone = data.get("phone", "").strip()

    if not name:
        return jsonify({
            "message": "Name cannot be empty!"
        }), 400

    if not validate_email(email):
        return jsonify({
            "message": "Invalid email address!"
        }), 400

    if not validate_phone(phone):
        return jsonify({
            "message": "Invalid phone number!"
        }), 400

    try:
        with get_db() as conn:
            conn.execute("""
                INSERT INTO contacts (name, email, phone)
                VALUES (?, ?, ?)
            """, (name, email, phone))

        return jsonify({
            "message": "Contact added successfully!"
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "message": "Email already exists!"
        }), 409


# Display all contacts
@app.route("/contacts", methods=["GET"])
def display_contacts():
    with get_db() as conn:
        contacts = conn.execute("""
            SELECT * FROM contacts ORDER BY id DESC
        """).fetchall()

    return jsonify([dict(contact) for contact in contacts])


# Search contacts
@app.route("/search", methods=["GET"])
def search_contact():
    query = request.args.get("q", "").strip().lower()

    with get_db() as conn:
        contacts = conn.execute(
            "SELECT * FROM contacts"
        ).fetchall()

    result = []

    for contact in contacts:
        if (
            query in contact["name"].lower()
            or query in contact["email"].lower()
            or query in contact["phone"]
        ):
            result.append(dict(contact))

    return jsonify(result)


# Delete contact
@app.route("/contacts/<int:contact_id>", methods=["DELETE"])
def delete_contact(contact_id):
    with get_db() as conn:
        cursor = conn.execute(
            "DELETE FROM contacts WHERE id = ?",
            (contact_id,)
        )

        if cursor.rowcount == 0:
            return jsonify({
                "message": "Contact not found!"
            }), 404

    return jsonify({
        "message": "Contact deleted successfully!"
    })


# Run application
if __name__ == "__main__":
    init_db()
    app.run(debug=True)
