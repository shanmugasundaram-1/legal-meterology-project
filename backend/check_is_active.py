import sys
from database import SessionLocal
import models
db = SessionLocal()
rules = db.query(models.Rule).all()
with open('log_rules.txt', 'w', encoding='utf-8') as f:
    for r in rules:
        f.write(f"{r.field_name}, is_active: {r.is_active}\n")
db.close()
