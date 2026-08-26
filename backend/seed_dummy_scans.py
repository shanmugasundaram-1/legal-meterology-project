from database import SessionLocal
import models
import json
from datetime import datetime
from sqlalchemy import text

db = SessionLocal()

# Check if admin user exists, get id
admin = db.query(models.User).filter(models.User.email == "admin@nexusocr.com").first()
if not admin:
    print("Admin not found. Cannot seed dummy scans.")
    db.close()
    exit()

def add_dummy_scan(idx, status, mrp_status, qty_status, c_date):
    scan = models.Scan(user_id=admin.id, status=status, upload_date=c_date)
    db.add(scan)
    db.commit()
    db.refresh(scan)

    # image
    img = models.ScanImage(scan_id=scan.id, image_type="front", image_path="frontend/public/logo.png")
    db.add(img)
    db.commit()

    # ocr result
    extracted = {"mrp": {"value":"150"}, "net_qty": {"value":"500g"}}
    ocr = models.OCRResult(scan_id=scan.id, raw_text=json.dumps(extracted))
    db.add(ocr)
    db.commit()

    # compliance results
    c1 = models.ComplianceResult(scan_id=scan.id, field_name="mrp", status=mrp_status, remarks="Found")
    c2 = models.ComplianceResult(scan_id=scan.id, field_name="net_qty", status=qty_status, remarks="Found")
    db.add(c1)
    db.add(c2)
    
    if status == "compliance_checked":
        scan.status = "compliance_checked"
    db.commit()

# Adding a few dummy ones representing history
try:
    add_dummy_scan(1, "compliance_checked", "pass", "pass", datetime.utcnow())
    add_dummy_scan(2, "compliance_checked", "pass", "issue", datetime.utcnow())
    add_dummy_scan(3, "compliance_checked", "fail", "fail", datetime.utcnow())
except Exception as e:
    print("Failed to seed dummy scans:", e)

db.close()
print("Seeded dummy scans for dashboard.")
