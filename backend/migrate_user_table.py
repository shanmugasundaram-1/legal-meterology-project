from database import engine
from sqlalchemy import text

with engine.connect() as conn:
    try:
        conn.execute(text("ALTER TABLE users RENAME COLUMN username TO email;"))
        conn.execute(text("ALTER TABLE users ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP;"))
        conn.commit()
        print("Successfully migrated users table to email framework.")
    except Exception as e:
        print(f"Migration error: {e}")
