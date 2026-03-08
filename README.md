e # Eligibility Agent

A functional, AI-powered lead generation tool that performs a "Gap Analysis" on candidate resumes against USCIS H-1B and O-1A requirements.

## Overview
This tool is designed to act as an "Eligibility Agent" for HR professionals and immigration paralegals. Instead of a simple math calculator, it uses advanced LLMs and Document Intelligence to analyze unstructured resumes against specific Job Descriptions, Salaries, and Locations to provide a compliance score.

It serves as a powerful Lead Magnet by calculating a "Visa Readiness Dashboard" and gating the highly valuable "RFE Red Flags" behind an email capture form.

## Technical Features
*   **Document Intelligence:** Uses `PyMuPDF` to robustly extract text from complex PDF resumes while maintaining structure.
*   **Compliance Scoring:** Leverages `gemini-3-flash-preview` to act as an expert USCIS Adjudicator, returning a strict JSON structure that evaluates:
    *   Education Alignment (Degree vs. Job Duties)
    *   Wage Compliance (Offered Salary vs. Role)
    *   Overall RFE (Request for Evidence) Risk
*   **Secure Lead Gate:** Implements a two-part API strategy. The backend generates the full AI analysis but only returns the high-level score to the frontend. The specific "RFE Red Flags" are saved in an SQLite database and locked until the user submits their Name and Email.

## Tech Stack
*   **Frontend:** React, TypeScript, Vite, Tailwind CSS
*   **Backend:** Python, FastAPI, Google Gemini API, PyMuPDF
*   **Database:** SQLite (for local assessment data persistence)

## Setup Instructions (Local Development)

### Prerequisites
*   Python 3.9+
*   Node.js & npm
*   A Google Gemini API Key

### Backend Setup
1. Navigate to the backend directory: `cd backend`
2. Create a virtual environment: `python -m venv venv`
3. Activate the virtual environment: `source venv/bin/activate` (or `venv\Scripts\activate` on Windows)
4. Install dependencies: `pip install -r requirements.txt`
5. Create a `.env` file in the `backend` directory and add your key:
   `GEMINI_API_KEY=your_api_key_here`
6. Start the FastAPI server: `uvicorn app.main:app --reload`
*(The backend will run on http://localhost:8000)*

### Frontend Setup
1. Navigate to the frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the Vite development server: `npm run dev`
*(The frontend will run on http://localhost:5173)*

## Assumptions
*   **Database:** SQLite is used for lightweight, local lead capture persistence to fulfill the assignment requirements without requiring external database provisioning. Leads can be exported to CSV.
*   **Authentication:** Authentication (JWT/OAuth) has been intentionally removed to reduce friction for lead generation.
*   **AI Context:** The Gemini AI prompt assumes generic, universally accepted H-1B criteria. For a production environment, this would be augmented with a specialized RAG system querying actual USCIS Adjudicator Field Manuals.
