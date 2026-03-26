from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List
from app import schemas
from app.database import get_db
from app.models import Project, User
from app.api import deps
from app.services.ai_service import ai_service
from app.services import file_generator
import google.generativeai as genai

router = APIRouter()

@router.post("/generate", response_model=schemas.ProjectOut)
def generate_project(
    request: schemas.ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    # 1. Fetch recent titles for this user so AI can avoid repeats
    recent_titles = (
        db.query(Project.title)
        .filter(Project.owner_id == current_user.id)
        .order_by(Project.id.desc())
        .limit(30)
        .all()
    )
    recent_title_list = [row[0] for row in recent_titles]

    # 2. Call AI Service
    ai_data = ai_service.generate_project_idea(
        domain=request.domain,
        difficulty=request.difficulty,
        language=request.language,
        recently_used_titles=recent_title_list,
    )
    
    # 3. Save to DB
    project = Project(
        title=ai_data["title"],
        problem_statement=ai_data["problem_statement"],
        domain=request.domain,
        difficulty=request.difficulty,
        language=request.language,
        full_content=ai_data, # Store everything as JSON
        owner_id=current_user.id,
        is_locked=False # UNLOCKED FOR EVERYONE
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    
    # 3. Return limited view (logic handled by ProjectOut schema or manual filtering)
    # The schema handles optional fields, but we must explicitly NOT set them if locked
    # However, SQLAlchemy model 'project' has no attrs for the JSON keys unless we map them.
    # We should return a dict or object that matches schemas.ProjectOut
    
    return _map_project_to_schema(project)

@router.get("/", response_model=List[schemas.ProjectOut])
def list_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    projects = db.query(Project).filter(Project.owner_id == current_user.id).all()
    return [_map_project_to_schema(p) for p in projects]

@router.get("/{project_id}", response_model=schemas.ProjectOut)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return _map_project_to_schema(project)

@router.delete("/{project_id}", status_code=204)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    db.delete(project)
    db.commit()
    return None

@router.get("/{project_id}/download/{file_type}")
def download_project_file(
    project_id: int,
    file_type: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    # Free for everyone now
    # if project.is_locked:
    #     raise HTTPException(status_code=403, detail="Project is locked. Please unlock to download.")
    
    if file_type == "pdf":
        file_stream = file_generator.generate_pdf_report(project)
        filename = f"{project.title}_Report.pdf"
        media_type = "application/pdf"
    elif file_type == "ppt":
        file_stream = file_generator.generate_ppt_presentation(project)
        filename = f"{project.title}_Presentation.pptx"
        media_type = "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    elif file_type == "zip":
        file_stream = file_generator.generate_source_code_zip(project)
        filename = f"{project.title}_Code.zip"
        media_type = "application/zip"
    else:
        raise HTTPException(status_code=400, detail="Invalid file type")
        
    headers = {
        'Content-Disposition': f'attachment; filename="{filename}"'
    }
    
    return StreamingResponse(iter([file_stream.getvalue()]), media_type=media_type, headers=headers)

@router.post("/{project_id}/ask", response_model=schemas.AskResponse)
def ask_project_assistant(
    project_id: int,
    request: schemas.AskRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id, Project.owner_id == current_user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    fc = project.full_content or {}
    question = request.question.strip()

    # Try Gemini first if real key
    if ai_service._has_real_key:
        try:
            context = (
                f"Project Title: {project.title}\n"
                f"Domain: {project.domain} | Difficulty: {project.difficulty} | Language: {project.language}\n"
                f"Problem Statement: {project.problem_statement}\n"
                f"Tech Stack: {', '.join(fc.get('tech_stack', []))}\n"
                f"Features: {chr(10).join(fc.get('features', []))}\n"
                f"Implementation Steps:\n{chr(10).join(fc.get('implementation_steps', []))}\n"
                f"Viva Questions:\n{chr(10).join(fc.get('viva_questions', []))}"
            )
            prompt = (
                f"You are an AI mentor helping a student build the following project.\n\n"
                f"{context}\n\n"
                f"Student's question: {question}\n\n"
                f"Answer clearly, concisely (3-6 sentences), and specific to this project. "
                f"Be encouraging and practical."
            )
            model = genai.GenerativeModel('gemini-2.0-flash')
            resp = model.generate_content(prompt)
            return {"answer": resp.text.strip()}
        except Exception as e:
            print(f"Gemini ask failed: {e}")

    # Smart mock fallback — search project content for relevant answer
    answer = _smart_mock_answer(question, fc, project)
    return {"answer": answer}


def _smart_mock_answer(question: str, fc: dict, project) -> str:
    q = question.lower()
    steps = fc.get("implementation_steps", [])
    tech_stack = fc.get("tech_stack", [])
    features = fc.get("features", [])
    viva = fc.get("viva_questions", [])

    # Tech stack questions
    if any(k in q for k in ["tech", "stack", "tool", "framework", "library", "language"]):
        stack_str = ", ".join(tech_stack) if tech_stack else project.language
        return (
            f"This project uses the following tech stack: **{stack_str}**. "
            f"The primary language is {project.language}. Each tool was chosen to best suit a {project.difficulty}-level {project.domain} project. "
            f"Refer to the Tech Stack section on this page for the full list."
        )

    # Setup / start questions
    if any(k in q for k in ["start", "setup", "begin", "install", "environment", "how to run", "first step"]):
        first_step = steps[0] if steps else None
        if first_step:
            lines = first_step.split("\n")
            how_line = next((l for l in lines if l.strip().startswith("How:")), None)
            install_line = next((l for l in lines if l.strip().startswith("Install:")), None)
            detail = (install_line or how_line or lines[0]).replace("How:", "").replace("Install:", "").strip()
            return (
                f"To get started with **{project.title}**, begin with Step 1: {detail} "
                f"Then follow the implementation guide on this page step by step. "
                f"Make sure you have {project.language} installed on your machine before anything else."
            )
        return f"Start by setting up the {project.language} development environment, then follow the implementation steps shown on this page."

    # Database questions
    if any(k in q for k in ["database", "db", "schema", "model", "table", "sql"]):
        db_step = next((s for s in steps if any(k in s.lower() for k in ["database", "model", "schema"])), None)
        if db_step:
            lines = db_step.split("\n")
            how_line = next((l for l in lines if l.strip().startswith("How:")), "").replace("How:", "").strip()
            return f"For the database setup: {how_line} Check the implementation steps on this page for the exact commands and file names."
        return f"This project uses a relational database. Define your models in the backend models folder, then run the table creation script. Check Step 3 in the implementation guide."

    # API / backend questions
    if any(k in q for k in ["api", "backend", "endpoint", "route", "server", "fastapi", "express", "flask"]):
        api_step = next((s for s in steps if any(k in s.lower() for k in ["api", "backend", "server", "route"])), None)
        if api_step:
            lines = api_step.split("\n")
            how_line = next((l for l in lines if l.strip().startswith("How:")), "").replace("How:", "").strip()
            return f"For the backend API: {how_line} Once the server is running, you can test endpoints via the auto-generated docs at http://localhost:8000/docs."
        return "Build your REST API routes in the backend folder. Use the chosen framework from your tech stack, add CRUD endpoints for your main resource, and protect them with JWT auth middleware."

    # Frontend / UI questions
    if any(k in q for k in ["frontend", "ui", "react", "component", "page", "css", "design"]):
        ui_step = next((s for s in steps if any(k in s.lower() for k in ["frontend", "ui", "component", "react"])), None)
        if ui_step:
            lines = ui_step.split("\n")
            how_line = next((l for l in lines if l.strip().startswith("How:")), "").replace("How:", "").strip()
            return f"For the frontend: {how_line} Run `npm run dev` to launch the dev server and see your changes live."
        return "Build your UI inside the frontend/src folder. Create page components for Login, Dashboard, and the main feature. Use Axios to connect to your backend API and display data dynamically."

    # Features questions
    if any(k in q for k in ["feature", "functionality", "what does", "what can", "capability"]):
        feat_str = "\n".join(f"• {f}" for f in features[:5]) if features else "See the Features section on this page."
        return f"**{project.title}** includes these key features:\n{feat_str}\n\nEach feature is implemented step by step in the implementation guide."

    # Viva / interview questions
    if any(k in q for k in ["viva", "interview", "question", "exam", "answer", "explain"]):
        first_viva = viva[0] if viva else None
        if first_viva:
            return (
                f"Great question! Here's a sample from your viva prep: **{first_viva}** "
                f"There are {len(viva)} total viva Q&A pairs in the Viva Questions section of this page — review them all before your presentation!"
            )
        return "Check the Viva Questions section on this page. It contains curated Q&A pairs specifically for this project to help you prepare for your academic presentation."

    # Deployment questions
    if any(k in q for k in ["deploy", "host", "production", "render", "vercel", "publish", "live"]):
        return (
            f"To deploy **{project.title}**: push the code to GitHub. "
            f"Connect the backend repo to Render.com (set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`). "
            f"For the frontend, run `npm run build` and deploy the `dist/` folder to Vercel or Netlify. "
            f"Update the API base URL in `frontend/src/services/api.js` to point to your live backend URL."
        )

    # Auth questions
    if any(k in q for k in ["auth", "login", "token", "jwt", "password", "register", "signup"]):
        return (
            f"Authentication in this project uses JWT tokens. "
            f"The signup endpoint hashes passwords with bcrypt and stores them. "
            f"The login endpoint verifies credentials and returns a signed JWT token. "
            f"On the frontend, store this token in localStorage and attach it as a Bearer header to every protected API request."
        )

    # Generic fallback — search steps for relevant keywords from the question
    words = [w for w in q.split() if len(w) > 3]
    for step in steps:
        if any(word in step.lower() for word in words):
            lines = step.split("\n")
            title = lines[0].strip()
            how_line = next((l for l in lines if l.strip().startswith("How:")), "").replace("How:", "").strip()
            if how_line:
                return f"Regarding your question — from the implementation guide ({title}): {how_line}"

    return (
        f"That's a great question about **{project.title}**! "
        f"I'd suggest checking the Implementation Steps section on this page — it has detailed instructions for every part of this {project.domain} project. "
        f"The Viva Questions section also covers common conceptual questions. "
        f"If you're stuck on a specific step, try asking me about it directly, like 'How do I set up the database?' or 'Explain the tech stack'."
    )


def _map_project_to_schema(project: Project) -> schemas.ProjectOut:
    # Basic fields
    data = {
        "id": project.id,
        "title": project.title,
        "problem_statement": project.problem_statement,
        "domain": project.domain,
        "difficulty": project.difficulty,
        "language": project.language,
        "owner_id": project.owner_id,
        "is_locked": False, # Always unlocked
        "created_at": project.created_at
    }
    
    # Always attach details from full_content
    if project.full_content:
        fc = project.full_content
        data.update({
            "real_world_application": fc.get("real_world_application"),
            "features": fc.get("features"),
            "tech_stack": fc.get("tech_stack"),
            "folder_structure": fc.get("folder_structure"),
            "starter_code": fc.get("starter_code"),
            "readme": fc.get("readme"),
            "ppt_outline": fc.get("ppt_outline"),
            "viva_questions": fc.get("viva_questions"),
            "resume_points": fc.get("resume_points"),
            "implementation_steps": fc.get("implementation_steps")
        })
        
    return data
