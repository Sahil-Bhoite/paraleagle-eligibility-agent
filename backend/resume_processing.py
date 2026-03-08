from fastapi import APIRouter, Form, UploadFile, File, HTTPException
import fitz  # PyMuPDF
import uuid
from gemini_service import save_initial_inputs, run_analysis_for_session, capture_lead_data

router = APIRouter()

# ---------------------------------------------------------
# STEP 1: INITIALIZE ANALYSIS (Data Extraction & Storage)
# ---------------------------------------------------------
@router.post("/init-analysis")
async def init_analysis(
    resume_file: UploadFile = File(...),
    job_description: str = Form(...),
    salary: str = Form(...),
    location: str = Form(...)
):
    """
    Receives the raw frontend inputs, extracts text/links from the PDF using PyMuPDF,
    and immediately saves it to the SQLite database with a 'pending' status.
    This ensures no candidate data is lost even if the user drops off the funnel early.
    """
    if not job_description or not salary or not location:
        raise HTTPException(status_code=400, detail="Missing required job details.")
    
    if not resume_file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        
    try:
        # Document Intelligence: Extract text and explicit hyperlinks from PDF in-memory
        pdf_bytes = await resume_file.read()
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        resume_text = ""
        for page in doc:
            resume_text += page.get_text()
            links = page.get_links()
            # If the candidate has linked portfolios, GitHubs, or certifications, append them to the text
            if links:
                resume_text += "\n[Hyperlinks on this page]:\n"
                for link in links:
                    if 'uri' in link:
                        resume_text += f"- {link['uri']}\n"
        
        # Generate a unique session token for this specific lead flow
        session_id = str(uuid.uuid4())
        
        # Store raw text securely in DB before doing any heavy AI processing
        save_initial_inputs(session_id, resume_text, job_description, salary, location)
        
        return {"session_id": session_id}
    except Exception as e:
        print(f"Error processing PDF: {e}")
        raise HTTPException(status_code=500, detail="Failed to parse PDF document.")


# ---------------------------------------------------------
# STEP 2: RUN ANALYSIS (AI Adjudication & Scoring)
# ---------------------------------------------------------
@router.post("/run-analysis")
async def run_analysis(session_id: str = Form(...)):
    """
    Uses the session_id to look up the saved resume text and job description,
    sends them to the LLM for compliance scoring, updates the database, 
    and returns ONLY the high-level scores to build anticipation (Teaser effect).
    """
    try:
        result = run_analysis_for_session(session_id)
        if not result:
            raise HTTPException(status_code=500, detail="AI analysis failed.")
        # Returns only the {"scores": ...} dict, deliberately hiding the RFE red flags
        return result
    except Exception as e:
        print(f"Error running analysis: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------
# STEP 3: CAPTURE LEAD (Unlock Full Report)
# ---------------------------------------------------------
@router.post("/leads/capture")
async def capture_lead(
    session_id: str = Form(...),
    name: str = Form(...),
    email: str = Form(...),
    company: str = Form(""),
    lead_type: str = Form("Recruiter")
):
    """
    The final step in the funnel. Accepts the user's contact info,
    updates their session row in the database marking them as 'captured',
    and returns the highly valuable "RFE Red Flags" array to the frontend.
    """
    try:
        # Updates DB and returns the locked RFE data array
        rfe_data = capture_lead_data(session_id, name, email, company, lead_type)
        return {"rfe_red_flags": rfe_data}
    except Exception as e:
        print(f"Error capturing lead: {e}")
        raise HTTPException(status_code=500, detail="Failed to capture lead data.")
