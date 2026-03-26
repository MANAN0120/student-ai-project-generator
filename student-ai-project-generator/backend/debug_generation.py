import sys
import os
from unittest.mock import MagicMock

# Add backend to path
sys.path.append(os.path.abspath("d:/AI PROJECT + GENERATOR/student-ai-project-generator/backend"))

# Mock database and config
sys.modules["app.core.config"] = MagicMock()
sys.modules["app.database"] = MagicMock()
sys.modules["sqlalchemy.orm"] = MagicMock()
sys.modules["fastapi"] = MagicMock()

# Mock google.generativeai to avoid import error if not installed in this specific env
sys.modules["google"] = MagicMock()
sys.modules["google.generativeai"] = MagicMock()

# Now import the service
from app.services.ai_service import AIService

def test_generation():
    print("Testing AI Generation...")
    service = AIService()
    # Mock the API key check to default to mock response if needed, or use the real one if env is set
    # But for safety, let's force a mock response first to check logic
    service.api_key = "mock" 
    
    try:
        result = service.generate_project_idea("Web Development", "Beginner", "Python")
        print("Generation Successful!")
        print("Keys returned:", result.keys())
        if "implementation_steps" in result:
             print("implementation_steps found:", len(result["implementation_steps"]))
        else:
             print("implementation_steps NOT found")
             
    except Exception as e:
        print(f"Generation Failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_generation()
