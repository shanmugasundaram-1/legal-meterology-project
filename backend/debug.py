import sys
from database import SessionLocal
import models
try:
    db = SessionLocal()
    rules = db.query(models.Rule).all()
    with open('log.txt', 'w', encoding='utf-8') as f:
        f.write(f"Rules count: {len(rules)}\n")
        for r in rules:
            f.write(f"{r.field_name}: {r.regex_pattern}\n")
    db.close()
except Exception as e:
    with open('log.txt', 'w', encoding='utf-8') as f:
        f.write(f"Error: {str(e)}")
