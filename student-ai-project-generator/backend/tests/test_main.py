from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "database": "connected"}

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to Student AI Project Generator API"}

def test_login_flow():
    # 1. Login (Get OTP)
    login_data = {"email": "test@test.com"}
    response = client.post(f"/api/v1/auth/login", json=login_data)
    assert response.status_code == 200
    assert "OTP sent successfully" in response.json()["message"]

    # 2. Verify (Get Token) - Using magic OTP '123456'
    verify_data = {"email": "test@test.com", "otp": "123456"}
    response = client.post(f"/api/v1/auth/verify", json=verify_data)
    assert response.status_code == 200
    token = response.json().get("access_token")
    assert token is not None
    return token

def test_dashboard_access_without_token():
    response = client.get("/api/v1/projects/")
    assert response.status_code == 401 # Unauthorized

def test_dashboard_access_with_token():
    token = test_login_flow()
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/v1/projects/", headers=headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_generate_project():
    token = test_login_flow()
    headers = {"Authorization": f"Bearer {token}"}
    data = {
        "domain": "Web Development",
        "difficulty": "Beginner",
        "language": "Python"
    }
    response = client.post("/api/v1/projects/generate", json=data, headers=headers)
    assert response.status_code == 200
    project = response.json()
    assert project["title"] is not None
    assert project["domain"] == "Web Development"
