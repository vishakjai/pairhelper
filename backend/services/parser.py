import uuid
from datetime import datetime
from models import Skill, RequirementSnapshot

def parse_job_requirement(job_diva_id: str) -> RequirementSnapshot:
    """
    Mock parser for MVP. In production, this would use NLP to extract
    structured data from JobDiva requirement text.
    """
    
    # Mock data - returns dummy job information
    mock_snapshot = RequirementSnapshot(
        jobDivaId=job_diva_id,
        jobTitle="Senior Java Developer",
        description="Seeking an experienced Java developer with Spring Boot expertise for a government contracting role in Fairfax, VA. Must have strong microservices background.",
        skills=[
            Skill(
                id=str(uuid.uuid4()),
                name="Java",
                matchType="Explicit",
                yearsExperience=5
            ),
            Skill(
                id=str(uuid.uuid4()),
                name="Spring Boot",
                matchType="Similar",
                yearsExperience=3
            ),
            Skill(
                id=str(uuid.uuid4()),
                name="Microservices Architecture",
                matchType="Similar",
                yearsExperience=3
            ),
            Skill(
                id=str(uuid.uuid4()),
                name="AWS",
                matchType="Similar",
                yearsExperience=2
            )
        ],
        education="BS in Computer Science or related field required",
        generatedAt=datetime.now()
    )
    
    return mock_snapshot
