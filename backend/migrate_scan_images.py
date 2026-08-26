import os
from database import engine, Base
import models

print("Creating scan_images table...")
models.Base.metadata.create_all(bind=engine)
print("Finished!")
