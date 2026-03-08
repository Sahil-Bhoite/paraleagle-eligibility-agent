from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import resume_processing

# ---------------------------------------------------------
# FASTAPI APPLICATION SETUP
# ---------------------------------------------------------
app = FastAPI(
    title="ParaLeagle Eligibility Agent API",
    description="Backend AI engine for evaluating Visa compliance and capturing leads.",
    version="1.0.0"
)

# Configure CORS to allow the React frontend to communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, this should be restricted to the specific frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------
# ROUTER REGISTRATION
# ---------------------------------------------------------
# Register the primary router that handles PDF extraction, AI analysis, and Lead generation
app.include_router(resume_processing.router)

@app.get("/")
def read_root():
    """Health check endpoint to verify the API is running."""
    return {"message": "ParaLeagle Eligibility Agent API is running."}
