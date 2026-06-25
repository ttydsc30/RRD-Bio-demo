from app.core.config import get_settings
from app.db.session import SessionLocal
from app.services.importer import init_db, seed_from_path


def main():
    settings = get_settings()
    db = SessionLocal()
    try:
        init_db(db)
        csv_path = settings.resolved_seed_csv_path
        if csv_path.exists():
            seed_from_path(db, csv_path)
    finally:
        db.close()


if __name__ == "__main__":
    main()
