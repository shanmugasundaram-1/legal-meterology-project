from fastapi import FastAPI, File, UploadFile, Depends, Form, HTTPException, status
from fastapi.responses import FileResponse
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from typing import Dict, List
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import SessionLocal, engine, Base
import models
from models import User, UserRole
import auth
import os
import shutil
import time
import cv2
import base64
import json
import re
from mistralai.client import Mistral
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

# Create tables
Base.metadata.create_all(bind=engine)

from sqlalchemy import text
try:
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE users CHANGE username email VARCHAR(100);"))
        except Exception as e: print("Migration Note:", e)
        try:
            conn.execute(text("ALTER TABLE users ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP;"))
        except Exception as e: print("Migration Note:", e)
        try:
            conn.execute(text("ALTER TABLE scans ADD COLUMN verified_by_admin_id INT NULL;"))
        except Exception as e: print("Migration Note:", e)
        conn.commit()
except Exception as e:
    print("MIGRATION_ERROR:", e)

app = FastAPI()
from fastapi.staticfiles import StaticFiles
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
app.mount("/static", StaticFiles(directory=UPLOAD_DIR), name="static")

# Allow CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

# Mistral setup
# Usel MISTRAL_API_KEY environment variable. For now using a placeholder.
mistral_api_key = os.environ.get("MISTRAL_API_KEY", "YOUR_MISTRAL_API_KEY")
client = Mistral(api_key=mistral_api_key)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class UserCreate(BaseModel):
    email: str
    password: str

@app.post("/signup")
async def signup(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_password = auth.get_password_hash(user.password)
    new_user = User(email=user.email, hashed_password=hashed_password, role=UserRole.user)
    db.add(new_user)
    db.commit()
    return {"status": "success", "message": "User created"}

@app.post("/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # Note: OAuth2 default form sends 'username' field, which we map to email here
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    if user.is_blocked:
        raise HTTPException(status_code=403, detail="Account is blocked by administrator")
    access_token = auth.create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer", "role": user.role.value}

# OpenCV Preprocessing function
def preprocess_for_ocr(image_path):
    # 1. Read image
    abs_image_path = os.path.abspath(image_path)
    img = cv2.imread(abs_image_path)
    if img is None:
        raise ValueError("Unsupported image format or corrupt file. Please upload a valid JPG, PNG, or WebP.")
        
    # 2. Convert to Grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # 3. Quality Check (Blur & Resolution)
    variance = cv2.Laplacian(gray, cv2.CV_64F).var()
    if variance < 80.0:  # Threshold for blurriness
        raise ValueError(f"Image is blurry (Score: {variance:.1f} < 80). Please retake a clear photo.")
        
    h, w = img.shape[:2]
    if h < 100 or w < 100:
        raise ValueError(f"Image resolution too low ({w}x{h}). Please upload a higher quality photo.")
    
    # 4. Noise Removal
    blur = cv2.GaussianBlur(gray, (5,5), 0)
    
    # Convert preprocessed image back to base64 for Mistral
    _, buffer = cv2.imencode('.jpg', blur)
    img_base64 = base64.b64encode(buffer).decode('utf-8')
    return img_base64

# Mistral OCR API call
def run_mistral_ocr(img_base64):
    messages = [
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "Analyze this packaging image and extract the following 6 mandatory compliance fields: 1) manufacturer_details 2) commodity_name 3) net_qty 4) mrp 5) mfg_date 6) consumer_care. MRP field must include any 'inclusive of all taxes' text if present. Net Qty must include the units (g/kg/ml). Return EXACTLY valid JSON with these keys mapping to their extracted values (or null if missing), with no additional formatting or markdown blocks."
                },
                {
                    "type": "image_url",
                    "image_url": f"data:image/jpeg;base64,{img_base64}"
                }
            ]
        }
    ]
    # using Pixtral which supports multimodal
    chat_response = client.chat.complete(
        model="pixtral-12b-2409",
        messages=messages
    )
    content = chat_response.choices[0].message.content
    content = content.replace("```json", "").replace("```", "").strip()
    return content

@app.get("/user/scans")
async def get_my_scans(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    scans = db.query(models.Scan).filter(models.Scan.user_id == current_user.id).order_by(models.Scan.upload_date.desc()).all()
    return [{"id": s.id, "image_path": s.image_path, "status": s.status, "upload_date": str(s.upload_date)} for s in scans]

@app.get("/user/notifications")
async def get_my_notifications(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    scans = db.query(models.Scan).filter(models.Scan.user_id == current_user.id).order_by(models.Scan.upload_date.desc()).limit(10).all()
    notifications = []
    for s in scans:
        if s.status != "uploaded":
            notifications.append({
                "id": f"notif_{s.id}",
                "message": f"Your submission #{s.id} status was updated to: {s.status.upper()}",
                "date": str(s.upload_date)
            })
    return notifications

@app.post("/upload/")
async def upload_image(
    files: List[UploadFile] = File(...),
    types: List[str] = Form(...),
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    timestamp = int(time.time())
    user_id = current_user.id

    db_scan = models.Scan(
        user_id=user_id,
        status="uploaded"
    )
    db.add(db_scan)
    db.commit()
    db.refresh(db_scan)

    for i, file in enumerate(files):
        image_type = types[i] if i < len(types) else "unknown"
        file_extension = file.filename.split(".")[-1]
        filename = f"scan{db_scan.id}_{image_type}_{timestamp}_{i}.{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        scan_img = models.ScanImage(
            scan_id=db_scan.id,
            image_type=image_type,
            image_path=file_path
        )
        db.add(scan_img)
        # For backward compatibility, save first image path in Scan
        if i == 0:
            db_scan.image_path = file_path
    db.commit()

    return {
        "message": "Upload successful",
        "scan_id": db_scan.id
    }

@app.post("/process_ocr/{scan_id}")
async def process_ocr(scan_id: int, db: Session = Depends(get_db)):
    scan = db.query(models.Scan).filter(models.Scan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
        
    try:
        # Update status to processing
        scan.status = "processing"
        db.commit()
        
        scan_images = db.query(models.ScanImage).filter(models.ScanImage.scan_id == scan_id).all()
        if not scan_images:
            # Fallback for old single images
            if scan.image_path:
               scan_images = [models.ScanImage(scan_id=scan.id, image_type="front", image_path=scan.image_path)]
            else:
               raise ValueError("No images found for this scan.")
               
        all_extracted_data = {}

        # 1. & 2. Preprocess and Run OCR for each image
        for s_img in scan_images:
            img_base64 = preprocess_for_ocr(s_img.image_path)
            extracted_text = run_mistral_ocr(img_base64)
            s_img.ocr_text = extracted_text
            
            try:
                parsed = json.loads(extracted_text)
                for k, v in parsed.items():
                    if v and str(v).strip().lower() not in ["null", "none", "", "n/a"]:
                        # prioritize existing values? Or just append/overwrite
                        if k not in all_extracted_data or not all_extracted_data[k]:
                            all_extracted_data[k] = {"value": v, "source": s_img.image_type}
                        else:
                            all_extracted_data[k]["value"] = str(all_extracted_data[k]["value"]) + f" | {v}"
                            if s_img.image_type not in all_extracted_data[k]["source"]:
                                all_extracted_data[k]["source"] += f", {s_img.image_type}"
            except json.JSONDecodeError:
                pass
                
        db.commit()

        # 3. Save combined extraction to OCR_Results
        combined_json_str = json.dumps(all_extracted_data)
        ocr_result = models.OCRResult(
            scan_id=scan.id,
            raw_text=combined_json_str,
            confidence_score=0.95 
        )
        db.add(ocr_result)
        
        # Update scan status
        scan.status = "completed"
        db.commit()
        db.refresh(ocr_result)
        
        return {
            "message": "OCR Processing Complete", 
            "scan_id": scan.id,
            "ocr_result_id": ocr_result.id,
            "extracted_text": combined_json_str
        }
        
    except ValueError as ve:
        scan.status = "failed"
        db.commit()
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        scan.status = "failed"
        db.commit()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/check_compliance/{scan_id}")
async def check_compliance(scan_id: int, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    # 1. Fetch OCR Result
    ocr_result = db.query(models.OCRResult).filter(models.OCRResult.scan_id == scan_id).first()
    if not ocr_result:
        raise HTTPException(status_code=404, detail="OCR Result not found for this scan")
        
    try:
        extracted_data = json.loads(ocr_result.raw_text)
    except json.JSONDecodeError:
        extracted_data = {}
    
    # 2. Fetch active rules from Database
    active_rules = db.query(models.Rule).filter(models.Rule.is_active == 1).all()
    if not active_rules:
        # Fallback if DB is empty - should ideally seed on startup
        active_rules = []
        
    compliance_output = {}
    
    # 3. Check if expected fields exist in parsed JSON and validate formats
    for rule in active_rules:
        field = rule.field_name
        pattern = rule.regex_pattern
        
        extracted_obj = extracted_data.get(field, {})
        value = extracted_obj.get("value") if isinstance(extracted_obj, dict) else extracted_data.get(field)
        source = extracted_obj.get("source", "unknown") if isinstance(extracted_obj, dict) else "unknown"
        
        if value and str(value).strip().lower() not in ["null", "none", ""]:
            # Check format using Regex from rules.json
            if re.search(pattern, str(value)):
                status = "pass"
                remarks = f"Found in {source} API: {value}"
            else:
                # Based on user feedback: If regex fails, it's a false positive from Mistral. Mark as Missing.
                status = "fail"
                remarks = f"Missing valid {field} format in extracted text: {value} (checked in {source})"
        else:
            status = "fail"
            remarks = f"Missing field: {field} (checked in all images)"
        
        # update compliance output to include remarks
        compliance_output[field] = {"status": status, "remarks": remarks}
        
        # 4. Save to Compliance_Results DB
        comp_result = models.ComplianceResult(
            scan_id=scan_id,
            field_name=field,
            status=status,
            remarks=remarks
        )
        db.add(comp_result)
        
    # Update main Scan status
    scan = db.query(models.Scan).filter(models.Scan.id == scan_id).first()
    if scan:
        scan.status = "compliance_checked"
        
    db.commit()
    
    return {
        "message": "Compliance Check Complete",
        "scan_id": scan_id,
        "results": compliance_output,
        "extracted_data": extracted_data
    }

# MODULE 5: Report Generation
@app.get("/report/{scan_id}")
async def generate_report(scan_id: int, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    scan = db.query(models.Scan).filter(models.Scan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
        
    if scan.user_id != current_user.id and current_user.role != models.UserRole.admin:
        raise HTTPException(status_code=403, detail="Not authorized to view this report")
        
    comp_res = db.query(models.ComplianceResult).filter(models.ComplianceResult.scan_id == scan_id).all()
    
    report_filename = f"report_scan_{scan_id}.pdf"
    report_path = os.path.join(UPLOAD_DIR, report_filename)
    
    c = canvas.Canvas(report_path, pagesize=letter)
    width, height = letter

    # --- Header Section ---
    c.setFont("Helvetica-Bold", 20)
    c.drawString(50, height - 50, "DEPARTMENT OF LEGAL METROLOGY")
    
    c.setFont("Helvetica", 14)
    c.drawString(50, height - 75, "Packaged Commodity Compliance Inspection Report")
    c.line(50, height - 85, width - 50, height - 85)

    # --- Metadata Section ---
    c.setFont("Helvetica-Bold", 12)
    c.drawString(50, height - 110, "Inspection Details:")
    c.setFont("Helvetica", 11)
    c.drawString(50, height - 130, f"Scan Reference ID: #{scan.id}")
    c.drawString(50, height - 145, f"Date Submitted: {scan.upload_date}")
    
    is_compliant = all([res.status == 'pass' for res in comp_res]) if comp_res else False
    
    c.setFont("Helvetica-Bold", 12)
    c.drawString(350, height - 130, "Overall Status:")
    if is_compliant:
        c.setFillColorRGB(0, 0.6, 0) # Green
        c.drawString(450, height - 130, "COMPLIANT")
    else:
        c.setFillColorRGB(0.8, 0, 0) # Red
        c.drawString(450, height - 130, "NON-COMPLIANT")
    c.setFillColorRGB(0, 0, 0)
    
    if scan.verified_by_admin_id:
        c.setFillColorRGB(0.8, 0.4, 0)
        c.drawString(350, height - 145, f"* Overridden manually by Admin ID: {scan.verified_by_admin_id}")
        c.setFillColorRGB(0, 0, 0)

    # --- Image Section ---
    if os.path.exists(scan.image_path):
        try:
            # draw original image
            c.drawImage(scan.image_path, 50, height - 370, width=200, height=200, preserveAspectRatio=True)
        except Exception:
            c.drawString(50, height - 250, "[Image Preview Not Available]")

    # --- Table Header ---
    table_y_start = height - 400
    c.setFont("Helvetica-Bold", 12)
    c.drawString(50, table_y_start, "Compliance Item")
    c.drawString(200, table_y_start, "Status")
    c.drawString(300, table_y_start, "Analysis Remarks")
    c.line(50, table_y_start - 10, width - 50, table_y_start - 10)
    
    # --- Table Content ---
    y = table_y_start - 30
    c.setFont("Helvetica", 10)
    for res in comp_res:
        field_formatted = res.field_name.replace("_", " ").title()
        c.drawString(50, y, field_formatted)
        
        # Color code status
        if res.status == 'pass': c.setFillColorRGB(0, 0.5, 0)
        elif res.status == 'issue': c.setFillColorRGB(0.8, 0.6, 0)
        else: c.setFillColorRGB(0.8, 0, 0)
        c.drawString(200, y, res.status.upper())
        c.setFillColorRGB(0, 0, 0)
        
        # Word wrap remarks (simple slicing for PDF)
        remark_text = res.remarks[:60] + "..." if len(res.remarks) > 60 else res.remarks
        c.drawString(300, y, remark_text)
        
        y -= 25
        
    c.setFont("Helvetica-Oblique", 9)
    c.drawString(50, 50, "This report is auto-generated by the AI Legal Metrology Platform. Results are subject to manual verification.")

    c.save()
    return FileResponse(report_path, filename=report_filename, media_type='application/pdf')

# MODULE 6: Dashboard Data
@app.get("/dashboard/me")
async def get_dashboard(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    user_id = current_user.id
    scans = db.query(models.Scan).filter(models.Scan.user_id == user_id).order_by(models.Scan.upload_date.desc()).all()
    results = []
    for scan in scans:
        comp_res = db.query(models.ComplianceResult).filter(models.ComplianceResult.scan_id == scan.id).all()
        results.append({
            "scan_id": scan.id,
            "image_path": scan.image_path,
            "status": scan.status,
            "upload_date": scan.upload_date,
            "compliance_summary": {c.field_name: c.status for c in comp_res}
        })
    return {"dashboard": results}

class OverrideRequest(BaseModel):
    status: str
    remarks: str

@app.post("/admin/override/{scan_id}")
async def override_scan(scan_id: int, request: OverrideRequest, current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    scan = db.query(models.Scan).filter(models.Scan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
        
    scan.status = request.status
    scan.verified_by_admin_id = current_admin.id
    
    audit = models.AuditLog(admin_id=current_admin.id, action=f"Overrode scan {scan_id} to {request.status}", target_id=scan_id, target_type="scan")
    db.add(audit)
    db.commit()
    
    return {"message": f"Scan manually overridden to '{request.status}'", "scan_id": scan_id}

@app.get("/admin/users")
async def get_all_users(current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    users = db.query(User).all()
    return [{"id": u.id, "email": u.email, "role": u.role.value, "created_at": str(u.created_at), "is_blocked": u.is_blocked} for u in users]

@app.post("/admin/users/{user_id}/promote")
async def promote_user(user_id: int, current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
    target_user.role = auth.UserRole.admin
    
    audit = models.AuditLog(admin_id=current_admin.id, action=f"Promoted user {target_user.email} to Admin", target_id=target_user.id, target_type="user")
    db.add(audit)
    db.commit()
    return {"status": "success", "message": f"User {target_user.email} promoted"}

@app.get("/admin/master")
async def get_master_data(current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    data = db.query(models.MasterData).all()
    return [{"id": d.id, "category": d.category, "key": d.key, "value": d.value} for d in data]

@app.post("/admin/master")
async def create_master_data(category: str, key: str, value: str, current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    new_data = models.MasterData(category=category, key=key, value=value)
    db.add(new_data)
    audit = models.AuditLog(admin_id=current_admin.id, action=f"Added master data key: {key}", target_type="master_data")
    db.add(audit)
    db.commit()
    return {"status": "success", "message": "Master data added"}

@app.get("/admin/audit")
async def get_audit_logs(current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    logs = db.query(models.AuditLog).order_by(models.AuditLog.timestamp.desc()).limit(100).all()
    return [{"id": l.id, "admin_id": l.admin_id, "action": l.action, "target_type": l.target_type, "timestamp": str(l.timestamp)} for l in logs]

@app.get("/admin/scans")
async def get_all_scans(current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    scans = db.query(models.Scan).order_by(models.Scan.upload_date.desc()).all()
    return {"scans": scans}

# MODULE 7: Admin Panel (Rules Management)
class RuleCreate(BaseModel):
    field_name: str
    regex_pattern: str
    description: str = None
    is_mandatory: bool = True

@app.get("/admin/rules")
async def get_rules(db: Session = Depends(get_db)):
    rules = db.query(models.Rule).all()
    return [{"id": r.id, "field": r.field_name, "pattern": r.regex_pattern, "desc": r.description, "mandatory": r.is_mandatory, "active": r.is_active} for r in rules]

@app.post("/admin/rules")
async def add_rule(rule: RuleCreate, current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    db_rule = models.Rule(field_name=rule.field_name, regex_pattern=rule.regex_pattern, description=rule.description, is_mandatory=rule.is_mandatory)
    db.add(db_rule)
    db.commit()
    return {"message": "Rule added successfully"}

@app.put("/admin/rules/{rule_id}/toggle")
async def toggle_rule(rule_id: int, current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    rule = db.query(models.Rule).filter(models.Rule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    rule.is_active = not rule.is_active
    db.commit()
    return {"message": f"Rule '{rule.field_name}' active status toggled to {rule.is_active}"}

@app.put("/admin/users/{user_id}/block")
async def toggle_block_user(user_id: int, current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
    target_user.is_blocked = not target_user.is_blocked
    db.commit()
    return {"message": f"User block status set to {target_user.is_blocked}"}

# MODULE 8: Disputes & Flagged Reports
class DisputeCreate(BaseModel):
    user_comment: str

@app.post("/scans/{scan_id}/dispute")
async def file_dispute(scan_id: int, dispute_data: DisputeCreate, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    scan = db.query(models.Scan).filter(models.Scan.id == scan_id).first()
    if not scan or scan.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Scan not found")
        
    existing = db.query(models.Dispute).filter(models.Dispute.scan_id == scan_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Dispute already filed for this scan")
        
    dispute = models.Dispute(scan_id=scan_id, user_comment=dispute_data.user_comment)
    db.add(dispute)
    
    # Flag the scan
    scan.status = "disputed"
    db.commit()
    return {"message": "Dispute filed successfully"}

@app.get("/admin/disputes")
async def get_disputes(current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    disputes = db.query(models.Dispute).order_by(models.Dispute.created_at.desc()).all()
    results = []
    for d in disputes:
        scan = db.query(models.Scan).filter(models.Scan.id == d.scan_id).first()
        results.append({
            "id": d.id,
            "scan_id": d.scan_id,
            "image_path": scan.image_path if scan else None,
            "user_comment": d.user_comment,
            "status": d.status,
            "admin_response": d.admin_response,
            "created_at": str(d.created_at)
        })
    return {"disputes": results}

class DisputeResolve(BaseModel):
    action: str # "approve" (override to compliant) or "reject" (keep non-compliant)
    admin_response: str

@app.put("/admin/disputes/{dispute_id}/resolve")
async def resolve_dispute(dispute_id: int, resolve_data: DisputeResolve, current_admin: User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    dispute = db.query(models.Dispute).filter(models.Dispute.id == dispute_id).first()
    if not dispute:
        raise HTTPException(status_code=404, detail="Dispute not found")
        
    scan = db.query(models.Scan).filter(models.Scan.id == dispute.scan_id).first()
    
    if resolve_data.action == "approve":
        scan.status = "compliance_checked" # Revert or mark compliant
        # Let's say overriding makes it compliant
        for comp in db.query(models.ComplianceResult).filter(models.ComplianceResult.scan_id == scan.id).all():
            comp.status = "pass"
            comp.remarks = "* Overridden by Admin Dispute Resolution"
        scan.verified_by_admin_id = current_admin.id
    else:
        scan.status = "compliance_checked" # Processed anyway. Keeps original.

    dispute.status = "resolved"
    dispute.admin_response = resolve_data.admin_response
    db.commit()
    
    return {"message": f"Dispute resolved as {resolve_data.action}"}

# Run startup migrations
@app.on_event("startup")
async def startup_event():
    db = SessionLocal()
    try:
        db.execute(text("ALTER TABLE users ADD COLUMN is_blocked BOOLEAN DEFAULT FALSE;"))
        db.commit()
    except Exception:
        pass # Column already exists
    
    # Auto-seed rules from json if db rule table is empty
    rules_count = db.query(models.Rule).count()
    if rules_count == 0:
        rules_path = os.path.join(os.path.dirname(__file__), "rules.json")
        if os.path.exists(rules_path):
            with open(rules_path, "r") as f:
                rules = json.load(f)
                for field, pattern in rules.items():
                    r = models.Rule(field_name=field, regex_pattern=pattern, description=field.replace("_", " ").title())
                    db.add(r)
            db.commit()
    db.close()

