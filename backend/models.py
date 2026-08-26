from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, Text, Enum, Boolean
from datetime import datetime
import enum
from database import Base

class UserRole(str, enum.Enum):
    admin = "admin"
    user = "user"

class AppType(str, enum.Enum):
    manufacturer = "manufacturer"
    dealer = "dealer"
    repairer = "repairer"
    verification = "verification"
    packaged_commodity = "packaged_commodity"
    importer = "importer"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(100), unique=True, index=True)
    hashed_password = Column(String(255))
    role = Column(Enum(UserRole), default=UserRole.user)
    is_blocked = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
class Scan(Base):
    __tablename__ = "scans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    # image_path is now in ScanImage table, we can keep the column for legacy but it's not strictly necessary. Let's keep it nullable for backward compatibility.
    image_path = Column(String(255), nullable=True) 
    upload_date = Column(DateTime, default=datetime.utcnow)
    status = Column(String(50), default="uploaded")
    verified_by_admin_id = Column(Integer, ForeignKey("users.id"), nullable=True)

class ScanImage(Base):
    __tablename__ = "scan_images"

    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(Integer, ForeignKey("scans.id"), index=True)
    image_type = Column(String(50)) # front, back, side
    image_path = Column(String(255))
    ocr_text = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class OCRResult(Base):
    __tablename__ = "ocr_results"

    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(Integer, ForeignKey("scans.id"), index=True)
    raw_text = Column(Text)
    confidence_score = Column(Float, nullable=True)

class ComplianceResult(Base):
    __tablename__ = "compliance_results"

    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(Integer, ForeignKey("scans.id"), index=True)
    field_name = Column(String(100))
    status = Column(String(50))
    remarks = Column(Text, nullable=True)

class MasterData(Base):
    __tablename__ = "master_data"
    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(50), index=True)
    key = Column(String(100), unique=True, index=True)
    value = Column(Text)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    admin_id = Column(Integer, ForeignKey("users.id"))
    action = Column(String(255))
    target_id = Column(Integer, nullable=True)
    target_type = Column(String(50), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

class Rule(Base):
    __tablename__ = "rules"
    id = Column(Integer, primary_key=True, index=True)
    field_name = Column(String(100), unique=True, index=True)
    regex_pattern = Column(String(255))
    description = Column(Text, nullable=True)
    is_mandatory = Column(Boolean, default=True)
    is_active = Column(Boolean, default=True)

class Dispute(Base):
    __tablename__ = "disputes"
    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(Integer, ForeignKey("scans.id"), index=True)
    user_comment = Column(Text)
    admin_response = Column(Text, nullable=True)
    status = Column(String(50), default="pending") # pending, resolved
    created_at = Column(DateTime, default=datetime.utcnow)

class Application(Base):
    __tablename__ = "applications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    application_type = Column(Enum(AppType))
    status = Column(String(50), default="draft")
    submitted_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class DocumentType(Base):
    __tablename__ = "document_types"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255))
    is_mandatory = Column(Integer, default=1)
    application_type = Column(Enum(AppType))

class ApplicationDocument(Base):
    __tablename__ = "application_documents"
    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("applications.id"), index=True)
    document_type_id = Column(Integer, ForeignKey("document_types.id"))
    scan_id = Column(Integer, ForeignKey("scans.id"), nullable=True) # Link to OCR scan record if applicable
    file_path = Column(String(255))
    verified_status = Column(String(50), default="pending")
    uploaded_at = Column(DateTime, default=datetime.utcnow)
