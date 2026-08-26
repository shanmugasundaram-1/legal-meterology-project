from database import SessionLocal
import models
import auth

db = SessionLocal()

# Add a user with literal 'admin' as email
existing_admin = db.query(models.User).filter(models.User.email == "admin").first()

if not existing_admin:
    hashed_pw = auth.get_password_hash("password123")
    admin_user = models.User(
        email="admin",
        hashed_password=hashed_pw,
        role=models.UserRole.admin
    )
    db.add(admin_user)
    db.commit()
    print("Created 'admin' user with password 'password123'")
else:
    print("'admin' already exists")

db.close()
