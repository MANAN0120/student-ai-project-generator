from app.database import engine, Base
from sqlalchemy import text

def update_db():
    print("Checking database for missing columns...")
    with engine.connect() as conn:
        try:
            # Check if columns exist (this is simplified, specifically for sqlite/postgres)
            # For SQLite, we can just try to add them and ignore errors if they exist, 
            # or check PRAGMA table_info.
            # Assuming SQLite for simplicity or standard SQL.
            
            # Since user might be using SQLite or PostgreSQL, let's use a safe approach.
            # We'll try to add the column and catch the error if it exists.
            
            print("Attempting to add is_2fa_enabled column...")
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN is_2fa_enabled BOOLEAN DEFAULT 0"))
                print("Added is_2fa_enabled.")
            except Exception as e:
                print(f"Column is_2fa_enabled might already exist or error: {e}")

            print("Attempting to add two_factor_secret column...")
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN two_factor_secret VARCHAR"))
                print("Added two_factor_secret.")
            except Exception as e:
                print(f"Column two_factor_secret might already exist or error: {e}")

            print("Attempting to add otp column...")
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN otp VARCHAR"))
                print("Added otp.")
            except Exception as e:
                print(f"Column otp might already exist or error: {e}")

            print("Attempting to add otp_expiry column...")
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN otp_expiry DATETIME"))
                print("Added otp_expiry.")
            except Exception as e:
                print(f"Column otp_expiry might already exist or error: {e}")
                
            print("Attempting to add full_name column...")
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN full_name VARCHAR"))
                print("Added full_name.")
            except Exception as e:
                print(f"Column full_name might already exist or error: {e}")

            print("Attempting to add hashed_password column...")
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN hashed_password VARCHAR"))
                print("Added hashed_password.")
            except Exception as e:
                print(f"Column hashed_password might already exist or error: {e}")

            print("Attempting to add is_active column...")
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN is_active BOOLEAN DEFAULT 1"))
                print("Added is_active.")
            except Exception as e:
                print(f"Column is_active might already exist or error: {e}")

            print("Attempting to add username column...")
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN username VARCHAR"))
                print("Added username.")
            except Exception as e:
                print(f"Column username might already exist or error: {e}")

            print("Attempting to add phone_number column...")
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN phone_number VARCHAR"))
                print("Added phone_number.")
            except Exception as e:
                print(f"Column phone_number might already exist or error: {e}")
                
            conn.commit()
            print("Database update finished.")
            
        except Exception as e:
            print(f"Error updating database: {e}")

if __name__ == "__main__":
    update_db()
