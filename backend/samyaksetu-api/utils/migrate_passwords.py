from db.database import SessionLocal
from models.Users import User
from core.security import hash_password

def migrate():
    db = SessionLocal()
    try:
        users = db.query(User).all()
        for user in users:
            # Only migrate if not already hashed
            if not user.Password.startswith("$2b$"):
                print(f"Hashing password for {user.email}...")
                user.Password = hash_password(user.Password)
        db.commit()
        print("✅ All passwords migrated successfully.")
    except Exception as e:
        db.rollback()
        print(f"❌ Migration failed: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    migrate()