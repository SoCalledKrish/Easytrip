"""Apply database migrations and seed data.

    python manage_db.py migrate              apply new migrations
    python manage_db.py seed                 apply new seed files
    python manage_db.py setup                both
    python manage_db.py baseline 018         mark files up to 018 as already applied

Each applied file is recorded in schema_migrations, so it runs only once.
Use baseline on a database whose tables were created by hand.
"""
import sys
from pathlib import Path

from sqlalchemy import text

from app.database import engine

DATABASE_DIR = Path(__file__).resolve().parent.parent / "database"


def files(folder):
    return sorted((DATABASE_DIR / folder).glob("*.sql"))


def ensure_tracking(conn):
    conn.execute(text("""
        CREATE TABLE IF NOT EXISTS schema_migrations (
            filename TEXT PRIMARY KEY,
            applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    """))


def applied(conn):
    return {row[0] for row in conn.execute(text("SELECT filename FROM schema_migrations"))}


def record(conn, path):
    conn.execute(
        text("INSERT INTO schema_migrations (filename) VALUES (:name)"),
        {"name": f"{path.parent.name}/{path.name}"},
    )


def apply(folder):
    with engine.begin() as conn:
        ensure_tracking(conn)
        done = applied(conn)
        if not done and conn.execute(text("SELECT to_regclass('public.countries')")).scalar():
            sys.exit(
                "This database already has tables but no migration history.\n"
                "Run 'python manage_db.py baseline <number>' with the last file you applied by hand."
            )

    for path in files(folder):
        if f"{folder}/{path.name}" in done:
            continue
        # One transaction per file: a failing file leaves nothing half applied.
        with engine.begin() as conn:
            # no_parameters stops the driver from treating "%" in the SQL as a placeholder.
            conn.exec_driver_sql(
                path.read_text(encoding="utf-8"),
                execution_options={"no_parameters": True},
            )
            record(conn, path)
        print(f"applied {folder}/{path.name}")


def baseline(last):
    with engine.begin() as conn:
        ensure_tracking(conn)
        done = applied(conn)
        for folder in ("migrations", "seed"):
            for path in files(folder):
                if path.name[:3] <= last and f"{folder}/{path.name}" not in done:
                    record(conn, path)
                    print(f"marked {folder}/{path.name}")


def main(args):
    if args == ["migrate"]:
        apply("migrations")
    elif args == ["seed"]:
        apply("seed")
    elif args == ["setup"]:
        apply("migrations")
        apply("seed")
    elif len(args) == 2 and args[0] == "baseline" and len(args[1]) == 3 and args[1].isdigit():
        baseline(args[1])
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
