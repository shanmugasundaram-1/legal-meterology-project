from database import SessionLocal
import models
db = SessionLocal()
print([r.field_name for r in db.query(models.Rule).all()])
db.close()
