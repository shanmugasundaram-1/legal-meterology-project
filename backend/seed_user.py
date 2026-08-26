from database import SessionLocal
import models
import auth

db = SessionLocal()

# Check if admin already exists
existing_user = db.query(models.User).filter(models.User.email == "admin@nexusocr.com").first()

if not existing_user:
    # Create an admin user: email='admin@nexusocr.com', password='password123'
    hashed_pw = auth.get_password_hash("password123")
    admin_user = models.User(
        email="admin@nexusocr.com",
        hashed_password=hashed_pw,
        role=models.UserRole.admin
    )
    db.add(admin_user)
    db.commit()
    print("Admin user created successfully! Email: 'admin@nexusocr.com', Password: 'password123'")
else:
    print("Admin user already exists!")

db.close()
