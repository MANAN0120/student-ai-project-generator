import io
import zipfile
from fpdf import FPDF
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.util import Inches, Pt
# from app.models.all_models import Project # Moved inside functions to avoid circular import

class PDFReport(FPDF):
    def header(self):
        self.set_font('Arial', 'B', 15)
        self.cell(0, 10, 'Student AI Project Report', 0, 1, 'C')
        self.ln(10)

    def footer(self):
        self.set_y(-15)
        self.set_font('Arial', 'I', 8)
        self.cell(0, 10, f'Page {self.page_no()}', 0, 0, 'C')

    def chapter_title(self, title):
        self.set_font('Arial', 'B', 12)
        self.cell(0, 10, title, 0, 1, 'L')
        self.ln(4)

    def chapter_body(self, body):
        self.set_font('Arial', '', 12)
        self.multi_cell(0, 10, body)
        self.ln()

def generate_pdf_report(project) -> io.BytesIO:
    pdf = PDFReport()
    pdf.add_page()
    
    # Title
    pdf.set_font('Arial', 'B', 24)
    pdf.cell(0, 20, project.title, 0, 1, 'C')
    pdf.ln(10)
    
    # Details
    pdf.set_font('Arial', '', 12)
    pdf.cell(0, 10, f"Domain: {project.domain}", 0, 1)
    pdf.cell(0, 10, f"Difficulty: {project.difficulty}", 0, 1)
    pdf.cell(0, 10, f"Language: {project.language}", 0, 1)
    pdf.ln(10)
    
    # Sections
    sections = [
        ("Problem Statement", project.problem_statement),
    ]
    
    if project.full_content:
        fc = project.full_content
        sections.extend([
            ("Real World Application", fc.get("real_world_application", "")),
            ("Features", fc.get("features", "")),
            ("Tech Stack", fc.get("tech_stack", "")),
            ("Folder Structure", fc.get("folder_structure", "")),
            ("PPT Outline", fc.get("ppt_outline", "")),
            ("Viva Questions", fc.get("viva_questions", "")),
            ("Implementation Steps", fc.get("implementation_steps", "")),
        ])
        
    for title, body in sections:
        if body:
            pdf.chapter_title(title)
            pdf.chapter_body(str(body))
            
    output = io.BytesIO()
    pdf_output = pdf.output(dest='S').encode('latin-1')
    output.write(pdf_output)
    output.seek(0)
    return output

def generate_ppt_presentation(project) -> io.BytesIO:
    prs = Presentation()
    
    # Slide 1: Title
    slide_layout = prs.slide_layouts[0] # Title Slide
    slide = prs.slides.add_slide(slide_layout)
    title = slide.shapes.title
    subtitle = slide.placeholders[1]
    title.text = project.title
    subtitle.text = f"A Project on {project.domain}\nLanguage: {project.language}"
    
    # Helper to add content slides
    def add_content_slide(header, content):
        layout = prs.slide_layouts[1] # Title and Content
        slide = prs.slides.add_slide(layout)
        title_shape = slide.shapes.title
        body_shape = slide.placeholders[1]
        
        title_shape.text = header
        tf = body_shape.text_frame
        tf.text = content[:1000] # Truncate if too long
        
    add_content_slide("Problem Statement", project.problem_statement)
    
    if project.full_content:
        fc = project.full_content
        add_content_slide("Proposed Solution", fc.get("real_world_application", "Solution details..."))
        add_content_slide("Key Features", fc.get("features", "List of features..."))
        add_content_slide("Tech Stack", fc.get("tech_stack", "Technologies used..."))
        add_content_slide("Conclusion", "Thank You.")
        
    output = io.BytesIO()
    prs.save(output)
    output.seek(0)
    return output

def generate_source_code_zip(project) -> io.BytesIO:
    output = io.BytesIO()
    with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED) as zip_file:
        # README.md
        readme_content = f"# {project.title}\n\n## Problem Statement\n{project.problem_statement}\n"
        if project.full_content:
            readme_content += f"\n## Setup\n{project.full_content.get('readme', 'Check docs')}"
        zip_file.writestr("README.md", readme_content)
        
        # Starter Code (Main file)
        ext = "py" if "python" in project.language.lower() else "js"
        comment = "#" if ext == "py" else "//"
        
        main_code = f"{comment} {project.title}\n{comment} Entry Point\n\nprint('Hello from Student AI Project Generator!')\n"
        
        if project.full_content and project.full_content.get("starter_code"):
             main_code = project.full_content.get("starter_code")
             
        zip_file.writestr(f"main.{ext}", main_code)
        
        # Requirements/Package.json
        if ext == "py":
            zip_file.writestr("requirements.txt", "requests==2.0.0\nflask==1.0.0")
        else:
            zip_file.writestr("package.json", '{\n  "name": "demo-project",\n  "version": "1.0.0"\n}')
            
    output.seek(0)
    return output
