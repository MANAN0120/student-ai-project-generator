from app.database import engine
from sqlalchemy import inspect

inspector = inspect(engine)
try:
    columns = inspector.get_columns('users')
    column_names = [c['name'] for c in columns]
    print(f"Columns in users: {column_names}")
except Exception as e:
    print(f"Error: {e}")
