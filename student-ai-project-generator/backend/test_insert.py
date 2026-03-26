from app.database import SessionLocal, engine, Base
from app.models import User
import traceback

print("Binding engine...")
Base.metadata.create_all(bind=engine)

db = SessionLocal()
try:
    print("Querying...")
    # Attempt simple query first
    user = db.query(User).filter(User.email == "test_debug@example.com").first()
    if not user:
        print("Creating user...")
        user = User(email="test_debug@example.com")
        db.add(user)
        db.commit()
    else:
        print("User found.")
        print(f"OTP: {user.otp}")
        user.otp = "123456"
        db.commit()

    print("Success!")
except Exception as e:
    with open("insert_error.txt", "w") as f:
        f.write(traceback.format_exc())
    print("Error written to insert_error.txt")
finally:
    db.close()
