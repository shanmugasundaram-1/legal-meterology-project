import json
import os
from database import SessionLocal
import models
import traceback

def seed():
    try:
        db = SessionLocal()
        rules_path = os.path.join(os.path.dirname(__file__), "rules.json")
        out = ""
        if os.path.exists(rules_path):
            with open(rules_path, "r", encoding="utf-8") as f:
                rules = json.load(f)
                for field, pattern in rules.items():
                    r = models.Rule(field_name=field, regex_pattern=pattern, description=field.replace("_", " ").title())
                    db.add(r)
            db.commit()
            out = "Rules seeded."
        else:
            out = "No rules.json"
        
        rules_count = db.query(models.Rule).count()
        out += f"\nRules count in DB: {rules_count}"
        
        with open('log.txt', 'w', encoding='utf-8') as f:
            f.write(out)
        db.close()
    except Exception as e:
        with open('log.txt', 'w', encoding='utf-8') as f:
            f.write(f"Error: {e}\n{traceback.format_exc()}")
seed()
