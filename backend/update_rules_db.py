import json
from database import SessionLocal
import models

def update_rules():
    db = SessionLocal()
    try:
        # Define strict, context-aware regex patterns as requested
        strict_mrp_pattern = r"(?i)(?:MRP|M\.R\.P\.?|Rs\.?|₹|price)\s*[:.]?\s*\d+(?:\.\d{1,2})?"
        strict_consumer_care_pattern = r"(?i)(?:\+91[\-\s]?)?[6-9]\d{9}|[\w.+-]+@[\w-]+\.[\w.-]+"
        
        # Update MRP
        mrp_rule = db.query(models.Rule).filter(models.Rule.field_name == "mrp").first()
        if mrp_rule:
            mrp_rule.regex_pattern = strict_mrp_pattern
            print("Updated MRP rule regex to strict context-aware pattern.")
            
        # Update Consumer Care
        cc_rule = db.query(models.Rule).filter(models.Rule.field_name == "consumer_care").first()
        if cc_rule:
            cc_rule.regex_pattern = strict_consumer_care_pattern
            print("Updated Consumer Care rule regex to match actual phone/email.")
            
        db.commit()
        print("Database rules updated successfully!")
    except Exception as e:
        print("Error updating rules:", e)
    finally:
        db.close()

if __name__ == "__main__":
    update_rules()
