import os
import json
import logging
from openai import AsyncOpenAI
from typing import Dict, List, Any

logger = logging.getLogger(__name__)

class LLMParserService:
    def __init__(self):
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            logger.warning("OPENAI_API_KEY not found in environment")
        self.client = AsyncOpenAI(api_key=api_key) if api_key else None
        
    async def parse_job_description(self, job_title: str, description: str, pay_rate_max: float = None) -> Dict[str, Any]:
        """
        Use LLM to extract structured information from job description.
        Returns: skills, questions, filters, education
        """
        if not self.client:
            logger.warning("OpenAI client not initialized, returning empty data")
            return self._get_default_response()
        
        prompt = f"""Analyze this job posting and extract structured information.

Job Title: {job_title}

Job Description:
{description}

Please extract the following information in JSON format:

1. **skills**: Array of top 8 most critical technical skills with:
   - name: skill name (e.g., "Python", "AWS", "Project Management")
   - proficiency: "Novice", "Practitioner", or "Expert" based on context (default to "Practitioner" if unclear)
   - matchType: "Explicit"

2. **education**: String describing education requirements. Infer if not explicit.

3. **questions**: Array of 3-5 specific technical/functional screening questions. Do NOT include generic questions about location, visa, or pay.

4. **filters**: Array of screening filters corresponding to the technical questions.

5. **domainExperience**: Array of strings for implied or explicit domain knowledge.

6. **recentJobExperience**: Array of strings describing specific recent experience requirements.

Focus on:
- **Skills**: Extract only the top 8. DO NOT ask for years of experience.
- **Questions**: Ask about proficiency/competency (e.g., "Rate your proficiency with X...").
- **Filters**: "Must be Practitioner or Expert" or similar criteria.

Return ONLY valid JSON, no other text:"""

        try:
            response = await self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an expert recruiter. Extract structured data in valid JSON. Prioritize accuracy."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                response_format={"type": "json_object"}
            )
            
            result = json.loads(response.choices[0].message.content)
            logger.info(f"LLM extracted {len(result.get('skills', []))} skills, {len(result.get('questions', []))} questions")
            
            # Validate and transform the response
            return self._validate_and_transform(result, pay_rate_max)
            
        except Exception as e:
            logger.error(f"LLM parsing error: {e}")
            return self._get_default_response()
    
    
    def _validate_and_transform(self, result: Dict, pay_rate_max: float = None) -> Dict[str, Any]:
        """Validate and transform LLM response to expected format"""
        # Ensure skills have proper structure
        import uuid
        skills = []
        for skill in result.get("skills", []):
            if isinstance(skill, dict) and "name" in skill:
                skills.append({
                    "id": str(uuid.uuid4()),
                    "name": skill.get("name", ""),
                    "yearsExperience": None, # Deprecated in favor of questions
                    "matchType": skill.get("matchType", "Explicit"),
                    "proficiency": skill.get("proficiency", "Practitioner")
                })
            elif isinstance(skill, str):
                skills.append({
                    "id": str(uuid.uuid4()),
                    "name": skill,
                    "yearsExperience": None,
                    "matchType": "Explicit",
                    "proficiency": "Practitioner"
                })
        
        # We now return ONLY LLM generated content. 
        # Standard/Logic-based questions (Location, Visa, Pay) are handled by Frontend.

        llm_questions = result.get("questions", [])
        llm_filters = result.get("filters", [])
        
        # Sync lengths
        final_questions = llm_questions
        final_filters = []
        for i in range(len(final_questions)):
            if i < len(llm_filters):
                final_filters.append(llm_filters[i])
            else:
                final_filters.append(f"Must provide satisfactory answer regarding {final_questions[i]}")
        
        return {
            "skills": skills[:8],  # Strict limit 8
            "education": result.get("education", ""),
            "questions": final_questions, 
            "filters": final_filters,
            "domainExperience": result.get("domainExperience", []),
            "recentJobExperience": result.get("recentJobExperience", [])
        }
    
    def _get_default_response(self) -> Dict[str, Any]:
        """Return default response when LLM is not available"""
        return {
            "skills": [],
            "education": "",
            "questions": [
                "Are you actively looking for new opportunities?",
                "What is your current location?",
                "Are you open to relocation for this role?",
                "What is your visa status?",
                "What is your expected hourly/salary rate?"
            ],
            "filters": [
                "Must be actively job seeking",
                "Must be in commutable distance or willing to relocate",
                "Must be willing to relocate if required",
                "Must have valid work authorization",
                "Must have valid work authorization",
                "Rate must be within budget"
            ],
            "domainExperience": [],
            "recentJobExperience": []
        }

llm_parser_service = LLMParserService()
