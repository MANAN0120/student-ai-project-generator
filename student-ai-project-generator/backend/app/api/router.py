from fastapi import APIRouter
from app.api.routes import auth, project, payment, users, collaboration

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(project.router, prefix="/projects", tags=["projects"])
api_router.include_router(payment.router, prefix="/payments", tags=["payments"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(collaboration.router, prefix="/collaboration", tags=["collaboration"])
