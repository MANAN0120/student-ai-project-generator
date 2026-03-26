
import requests
import json

BASE_URL = "http://localhost:8000/api/v1"

# 1. Login/Get Token (Mock)
# For simplicity, we assume we can generate a project without auth if we disable deps, 
# but the route requires it. Let's try to hit the backend directly or use a mock token if possible.
# Actually, let's just use the reproduction script style to import and run the service logic 
# directly to verify the 'file_generator' fix first, then HIT the API.

import sys
import os
sys.path.append(os.getcwd())

try:
    from app.services import file_generator
    from app.models.all_models import Project
    print("[SUCCESS] file_generator imported successfully (Circular dependency fixed).")
except Exception as e:
    print(f"[FAIL] file_generator import failed: {e}")
    sys.exit(1)

# Test Schema return
from app.api.routes.project import _map_project_to_schema
from datetime import datetime

mock_project = Project(
    id=1,
    title="Test Project",
    is_locked=True, # Even if DB says True
    full_content={"features": ["Free Feature"]},
    owner_id=1,
    created_at=datetime.utcnow()
)


mapped = _map_project_to_schema(mock_project)
if mapped["is_locked"] is False and "features" in mapped:
    print("[SUCCESS] _map_project_to_schema returns unlocked content.")
else:
    print(f"[FAIL] Schema mapping failed: {mapped}")

# Check for implementation steps (mock property for now since we didn't add it to Project model explicit column but it's in full_content)
mock_project.full_content["implementation_steps"] = ["Step 1", "Step 2"]
mapped_with_steps = _map_project_to_schema(mock_project)
if "implementation_steps" in mapped_with_steps and len(mapped_with_steps["implementation_steps"]) > 0:
    print("[SUCCESS] _map_project_to_schema includes implementation_steps.")
else:
    print(f"[FAIL] Implementation steps missing from schema: {mapped_with_steps.keys()}")
