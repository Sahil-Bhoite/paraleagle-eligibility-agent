import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
import uuid
import sqlite3
from datetime import datetime

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=GEMINI_API_KEY)

# Use Gemini 3 Flash Preview as requested
GEMINI_MODEL = "gemini-3-flash-preview"
DB_PATH = "sql_app.db"

# ---------------------------------------------------------
# DATABASE INITIALIZATION
# ---------------------------------------------------------
def init_db():
    """Creates the SQLite database and handles lazy-migrations for adding new columns."""
    os.makedirs(os.path.dirname(DB_PATH) or ".", exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    
    # The ultimate lead generation table. Stores raw context, AI analysis, and captured contact info.
    c.execute('''
        CREATE TABLE IF NOT EXISTS leads (
            session_id TEXT PRIMARY KEY,
            resume_text TEXT,
            job_description TEXT,
            salary TEXT,
            location TEXT,
            status TEXT,
            full_json TEXT,
            name TEXT,
            email TEXT,
            company TEXT,
            lead_type TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Simple migration block to gracefully add columns if database was created in earlier versions
    for col in ['resume_text', 'job_description', 'salary', 'location', 'status', 'full_json', 'name', 'email', 'company', 'lead_type']:
        try:
            c.execute(f"ALTER TABLE leads ADD COLUMN {col} TEXT")
        except sqlite3.OperationalError:
            pass
    try:
        c.execute("ALTER TABLE leads ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    except sqlite3.OperationalError:
        pass
        
    conn.commit()
    conn.close()

# Automatically initialize DB structure when backend spins up
init_db()

# ---------------------------------------------------------
# DB: STEP 1 (Save Raw Data)
# ---------------------------------------------------------
def save_initial_inputs(session_id: str, resume_text: str, jd_text: str, salary: str, location: str):
    """Saves the raw candidate context immediately before analysis to prevent data loss."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        INSERT INTO leads (session_id, resume_text, job_description, salary, location, status)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (session_id, resume_text, jd_text, salary, location, 'pending'))
    conn.commit()
    conn.close()

# ---------------------------------------------------------
# DB & AI: STEP 2 (Process Data)
# ---------------------------------------------------------
def run_analysis_for_session(session_id: str) -> dict:
    """
    Fetches the raw context from the database, feeds it to the Gemini LLM 
    acting as a USCIS Adjudicator, saves the full AI reasoning back to the DB, 
    and returns just the high-level scores to the frontend.
    """
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT resume_text, job_description, salary, location FROM leads WHERE session_id=?", (session_id,))
    row = c.fetchone()
    conn.close()
    
    if not row:
        raise Exception("Analysis session not found.")
        
    resume_text, jd_text, salary, location = row
    current_date = datetime.now().strftime("%B %Y")
    
    prompt = f"""
You are an expert USCIS Adjudicator and Immigration Paralegal. 
Perform a "Gap Analysis" to determine if a candidate qualifies for an H-1B Visa (Specialty Occupation).
Note: The current date is {current_date}. Do not flag recent or ongoing roles as "future dates" if they encompass the current year.

### Inputs:
Job Description:
{jd_text}

Offered Salary: {salary}
Job Location: {location}

Resume Text (Extracted from PDF):
{resume_text}

### EVALUATION CATEGORIES:
1. **Education Alignment** (0-100)
   - Does the candidate's degree match the specialized knowledge required by the JD?
   - E.g. A Computer Science degree for a Software Engineer role = 100.
2. **Wage Compliance** (0-100)
   - Does the offered salary meet expected prevailing wages for this role and location?
3. **RFE Risk** (0-100)
   - Higher score means higher risk of Request for Evidence. Evaluate overall inconsistencies.

### OUTPUT FORMAT (JSON ONLY):
Return exactly this JSON structure:
{{
    "scores": {{
        "education_alignment": <0-100>,
        "wage_compliance": <0-100>,
        "rfe_risk": <0-100>,
        "overall_match": <0-100>
    }},
    "rfe_red_flags": [
        "<Detailed explanation of red flag 1>",
        "<Detailed explanation of red flag 2>",
        "<Detailed explanation of red flag 3>"
    ]
}}
IMPORTANT: Return ONLY the JSON object.
"""
    try:
        model = genai.GenerativeModel(GEMINI_MODEL)
        response = model.generate_content(
            contents=[{"role": "user", "parts": [prompt]}],
            generation_config=genai.types.GenerationConfig(
                temperature=0.2
            )
        )
        
        response_text = response.text.strip()
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
            
        result = json.loads(response_text.strip())
        
        # Update full result to SQLite securely
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute("UPDATE leads SET full_json=?, status='analyzed' WHERE session_id=?", (json.dumps(result), session_id))
        conn.commit()
        conn.close()
        
        return {
            "scores": result.get("scores", {}),
        }
    except Exception as e:
        print(f"Gemini Error: {e}")
        return None

# ---------------------------------------------------------
# DB: STEP 3 (Capture Lead & Unlock Data)
# ---------------------------------------------------------
def capture_lead_data(session_id: str, name: str, email: str, company: str, lead_type: str) -> dict:
    """
    Called when user submits the lead form. Updates their session with contact info,
    triggers a CSV export, and retrieves the locked RFE Red Flags from the DB to return to the frontend.
    """
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("UPDATE leads SET name=?, email=?, company=?, lead_type=?, status='captured' WHERE session_id=?", 
              (name, email, company, lead_type, session_id))
    c.execute("SELECT full_json FROM leads WHERE session_id=?", (session_id,))
    row = c.fetchone()
    conn.commit()
    conn.close()
    
    # Auto-export to CSV whenever a new lead is successfully captured
    try:
        from export_leads import export_to_csv
        export_to_csv()
    except Exception as e:
        print(f"Auto-export failed: {e}")
    
    # Return the locked data arrays
    if row and row[0]:
        return json.loads(row[0]).get("rfe_red_flags", [])
    return []
