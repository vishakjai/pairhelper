from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import uuid
from datetime import datetime
from models import ParseJobRequest, ParseJobResponse
from services.jobdiva_service import jobdiva_service

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="RecruitBot Remarks Builder API",
    description="Backend API for parsing JobDiva requirements and generating structured data",
    version="1.0.0"
)

# CORS middleware for frontend communication  
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5001", "http://127.0.0.1:5001", "http://localhost:5000", "http://127.0.0.1:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "ok",
        "service": "RecruitBot Remarks Builder API",
        "version": "1.0.0"
    }

@app.post("/parse-job", response_model=ParseJobResponse)
async def parse_job(request: ParseJobRequest):
    """
    Fetch job details from JobDiva and use LLM to extract structured data.
    """
    try:
        # Fetch from JobDiva (includes LLM parsing)
        job_data = await jobdiva_service.get_job_by_id(request.jobDivaId)
        
        if not job_data:
            raise HTTPException(
                status_code=404,
                detail=f"Job {request.jobDivaId} not found in JobDiva"
            )
        
        # Add IDs to skills if they don't have them
        skills = []
        for skill in job_data.get("skills", []):
            if isinstance(skill, dict):
                if not skill.get("id"):
                    skill["id"] = str(uuid.uuid4())
                skills.append(skill)
        
        # Verify types before returning
        client_company = job_data.get("companyName")
        if client_company is not None:
             client_company = str(client_company) # Ensure string

        posting_description = job_data.get("postingDescription")
        if posting_description is not None:
             posting_description = str(posting_description)

        print(f"DEBUG: Returning response with company='{client_company}'", flush=True)

        return ParseJobResponse(
            jobDivaId=str(job_data["id"]),
            jobTitle=job_data["title"],
            description=job_data["description"],
            postingDescription=posting_description,
            clientCompany=client_company,
            skills=skills,
            education=str(job_data.get("education", "")),
            questions=job_data.get("questions", []),
            filters=job_data.get("filters", []),
            generatedAt=datetime.now()
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to parse job requirement: {str(e)}"
        )

@app.get("/health")
async def health():
    """Detailed health check"""
    return {
        "status": "healthy",
        "llm_enabled": bool(os.getenv("OPENAI_API_KEY")),
        "supabase_configured": bool(os.getenv("SUPABASE_URL"))
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=9000)
