"""Load EasyTrip data.

    python manage_db.py add-data    add the rows from database/seed/019 onwards (safe to repeat)
    python manage_db.py setup       create the tables and load everything, on an empty local database

add-data only adds and updates rows. It never changes tables or settings.
"""
import sys
from pathlib import Path

from sqlalchemy import text

from app.database import engine

DATABASE_DIR = Path(__file__).resolve().parent.parent / "database"
LOCAL_HOSTS = ("localhost", "127.0.0.1", "db")


def run(conn, folder, first="001"):
    for path in sorted((DATABASE_DIR / folder).glob("*.sql")):
        if path.name[:3] >= first:
            # no_parameters stops the driver from treating "%" in the SQL as a placeholder.
            conn.exec_driver_sql(
                path.read_text(encoding="utf-8"), execution_options={"no_parameters": True}
            )
            print(f"ran {folder}/{path.name}")


def main(args):
    # One transaction: if any file fails, nothing is kept.
    if args == ["add-data"]:
        with engine.begin() as conn:
            run(conn, "seed", first="019")
    elif args == ["setup"]:
        if engine.url.host not in LOCAL_HOSTS:
            sys.exit("setup creates tables, so it only runs on a local database. Use add-data instead.")
        with engine.begin() as conn:
            if conn.execute(text("SELECT to_regclass('public.countries')")).scalar():
                sys.exit("This database already has tables. Use add-data instead.")
            run(conn, "migrations")
            run(conn, "seed")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
