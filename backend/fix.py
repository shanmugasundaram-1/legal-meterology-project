import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

print('Starting fix...')
env_path = os.path.join(os.path.dirname(__file__), '..', '.env')
load_dotenv(dotenv_path=env_path)
url = os.environ.get('SQLALCHEMY_DATABASE_URL', 'mysql+pymysql://root:password@127.0.0.1/ocr_db')
print('URL fetched.')
engine = create_engine(url)

with engine.connect() as conn:
    try:
        conn.execute(text('ALTER TABLE users CHANGE username email VARCHAR(100);'))
        print('Renamed username to email')
    except Exception as e:
        print('Error:', e)

    try:
        conn.execute(text('ALTER TABLE users ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP;'))
        print('Added created_at')
    except Exception as e:
        print('Error:', e)

    try:
        conn.execute(text('ALTER TABLE scans ADD COLUMN verified_by_admin_id INT NULL;'))
        print('Added verified_by_admin_id')
    except Exception as e:
        print('Error:', e)
    
    conn.commit()
    print('Database migration done!')
