import os
import sqlite3
from functools import wraps
from flask import Flask, render_template, request, redirect, url_for, flash, session
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-secret-key-change-this")
DATABASE = os.path.join(os.path.dirname(__file__), "database.db")


def get_db():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with get_db() as db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'job_seeker'
            )
        """)
        db.execute("""
            CREATE TABLE IF NOT EXISTS jobs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                company TEXT NOT NULL,
                location TEXT NOT NULL,
                job_type TEXT NOT NULL,
                description TEXT NOT NULL
            )
        """)
        db.execute("""
            CREATE TABLE IF NOT EXISTS applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                job_id INTEGER NOT NULL,
                applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, job_id),
                FOREIGN KEY(user_id) REFERENCES users(id),
                FOREIGN KEY(job_id) REFERENCES jobs(id)
            )
        """)

        # Create a demo administrator on first run.
        admin = db.execute("SELECT id FROM users WHERE email = ?",
                            ("admin@jobportal.com",)).fetchone()
        if not admin:
            db.execute(
                "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
                ("Portal Admin", "admin@jobportal.com",
                 generate_password_hash("Admin123!"), "admin")
            )

        count = db.execute("SELECT COUNT(*) AS total FROM jobs").fetchone()["total"]
        if count == 0:
            sample_jobs = [
                ("Junior Python Developer", "BrightTech Solutions", "Bengaluru", "Full-time",
                 "Work with a development team to build and test Python applications. "
                 "Basic Python knowledge and a willingness to learn are required."),
                ("Accounts Assistant", "GreenLeaf Finance", "Tirupati", "Full-time",
                 "Assist with invoices, data entry, account records and basic Excel reports. "
                 "B.Com graduates with attention to detail are welcome."),
                ("Web Development Intern", "PixelWorks Studio", "Remote", "Internship",
                 "Learn HTML, CSS and Python while helping create and maintain websites. "
                 "This is a beginner-friendly internship role.")
            ]
            db.executemany(
                "INSERT INTO jobs (title, company, location, job_type, description) "
                "VALUES (?, ?, ?, ?, ?)", sample_jobs
            )


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        if "user_id" not in session:
            flash("Please log in to continue.", "warning")
            return redirect(url_for("login"))
        return view(*args, **kwargs)
    return wrapped


def admin_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        if session.get("role") != "admin":
            flash("Administrator access is required.", "warning")
            return redirect(url_for("index"))
        return view(*args, **kwargs)
    return wrapped


@app.route("/")
def index():
    search = request.args.get("q", "").strip()
    with get_db() as db:
        if search:
            pattern = f"%{search}%"
            jobs = db.execute(
                """SELECT * FROM jobs
                   WHERE title LIKE ? OR company LIKE ? OR location LIKE ?
                   ORDER BY id DESC""",
                (pattern, pattern, pattern)
            ).fetchall()
        else:
            jobs = db.execute("SELECT * FROM jobs ORDER BY id DESC").fetchall()
    return render_template("index.html", jobs=jobs, search=search)


@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")

        if not name or not email or len(password) < 6:
            flash("Enter your name and email, and use a password of at least 6 characters.", "error")
            return render_template("register.html")

        try:
            with get_db() as db:
                db.execute(
                    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                    (name, email, generate_password_hash(password))
                )
            flash("Account created! You can now log in.", "success")
            return redirect(url_for("login"))
        except sqlite3.IntegrityError:
            flash("That email address is already registered.", "error")

    return render_template("register.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        with get_db() as db:
            user = db.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()

        if user and check_password_hash(user["password_hash"], password):
            session.clear()
            session["user_id"] = user["id"]
            session["name"] = user["name"]
            session["role"] = user["role"]
            flash(f"Welcome, {user['name']}!", "success")
            return redirect(url_for("admin_dashboard" if user["role"] == "admin" else "index"))

        flash("Invalid email or password.", "error")

    return render_template("login.html")


@app.route("/logout")
def logout():
    session.clear()
    flash("You have been logged out.", "success")
    return redirect(url_for("index"))


@app.route("/job/<int:job_id>")
def job_details(job_id):
    with get_db() as db:
        job = db.execute("SELECT * FROM jobs WHERE id = ?", (job_id,)).fetchone()
    if not job:
        flash("Job not found.", "error")
        return redirect(url_for("index"))
    return render_template("job_details.html", job=job)


@app.route("/apply/<int:job_id>", methods=["POST"])
@login_required
def apply(job_id):
    if session.get("role") == "admin":
        flash("Administrator accounts cannot apply for jobs.", "warning")
        return redirect(url_for("job_details", job_id=job_id))

    try:
        with get_db() as db:
            job = db.execute("SELECT id FROM jobs WHERE id = ?", (job_id,)).fetchone()
            if not job:
                flash("Job not found.", "error")
                return redirect(url_for("index"))
            db.execute(
                "INSERT INTO applications (user_id, job_id) VALUES (?, ?)",
                (session["user_id"], job_id)
            )
        flash("Your application was submitted successfully!", "success")
    except sqlite3.IntegrityError:
        flash("You have already applied for this job.", "warning")

    return redirect(url_for("dashboard"))


@app.route("/dashboard")
@login_required
def dashboard():
    with get_db() as db:
        applications = db.execute("""
            SELECT jobs.title, jobs.company, jobs.location, applications.applied_at
            FROM applications
            JOIN jobs ON jobs.id = applications.job_id
            WHERE applications.user_id = ?
            ORDER BY applications.applied_at DESC
        """, (session["user_id"],)).fetchall()
    return render_template("dashboard.html", applications=applications)


@app.route("/admin", methods=["GET", "POST"])
@admin_required
def admin_dashboard():
    if request.method == "POST":
        title = request.form.get("title", "").strip()
        company = request.form.get("company", "").strip()
        location = request.form.get("location", "").strip()
        job_type = request.form.get("job_type", "").strip()
        description = request.form.get("description", "").strip()

        if all([title, company, location, job_type, description]):
            with get_db() as db:
                db.execute(
                    """INSERT INTO jobs (title, company, location, job_type, description)
                       VALUES (?, ?, ?, ?, ?)""",
                    (title, company, location, job_type, description)
                )
            flash("Job listing added successfully.", "success")
            return redirect(url_for("admin_dashboard"))
        flash("Please fill in every field.", "error")

    with get_db() as db:
        jobs = db.execute("""
            SELECT jobs.*, COUNT(applications.id) AS application_count
            FROM jobs LEFT JOIN applications ON jobs.id = applications.job_id
            GROUP BY jobs.id ORDER BY jobs.id DESC
        """).fetchall()
    return render_template("admin.html", jobs=jobs)


@app.route("/admin/delete/<int:job_id>", methods=["POST"])
@admin_required
def delete_job(job_id):
    with get_db() as db:
        db.execute("DELETE FROM applications WHERE job_id = ?", (job_id,))
        db.execute("DELETE FROM jobs WHERE id = ?", (job_id,))
    flash("Job listing deleted.", "success")
    return redirect(url_for("admin_dashboard"))


if __name__ == "__main__":
    init_db()
    app.run(debug=True)
