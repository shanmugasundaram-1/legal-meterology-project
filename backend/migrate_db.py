from database import engine
from sqlalchemy import text

with engine.connect() as conn:
    try:
        conn.execute(text("ALTER TABLE scans ADD COLUMN verified_by_admin_id INT NULL;"))
        conn.execute(text("ALTER TABLE scans ADD CONSTRAINT fk_admin FOREIGN KEY (verified_by_admin_id) REFERENCES users(id);"))
        conn.commit()
        print("Successfully added verified_by_admin_id to scans table.")
    except Exception as e:
        print(f"Migration error: {e}")
