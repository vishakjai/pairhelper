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
        
    async def parse_job_description(self, job_title: str, description: str) -> Dict[str, Any]:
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

1. **skills**: Array of required skills with:
   - name: skill name (e.g., "Python", "AWS", "Project Management")
   - yearsExperience: number of years required (if mentioned, otherwise null)
   - matchType: "Explicit" for must-have skills, "Similar" for nice-to-have/related skills

2. **education**: String describing education requirements (e.g., "Bachelor's degree in Computer Science required")

3. **questions**: Array of 5-7 relevant pre-screening questions to ask candidates

4. **filters**: Array of screening filters/criteria that map to the questions (same length as questions)

Focus on:
- Extract only skills explicitly mentioned or strongly implied
- Questions should be specific to this role, not generic
- Filters should be concrete criteria (e.g., "Must have 5+ years Python experience")

Return ONLY valid JSON, no other text:"""

        try:
            response = await self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an expert recruiter analyzing job descriptions. Extract structured data in valid JSON format only."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                response_format={"type": "json_object"}
            )
            
            result = json.loads(response.choices[0].message.content)
            logger.info(f"LLM extracted {len(result.get('skills', []))} skills, {len(result.get('questions', []))} questions")
            
            # Validate and transform the response
            return self._validate_and_transform(result)
            
        except Exception as e:
            logger.error(f"LLM parsing error: {e}")
            return self._get_default_response()
    
    def _validate_and_transform(self, result: Dict) -> Dict[str, Any]:
        """Validate and transform LLM response to expected format"""
        # Ensure skills have proper structure
        skills = []
        for skill in result.get("skills", []):
            if isinstance(skill, dict) and "name" in skill:
                skills.append({
                    "name": skill.get("name", ""),
                    "yearsExperience": skill.get("yearsExperience"),
                    "matchType": skill.get("matchType", "Explicit")
                })
            elif isinstance(skill, str):
                skills.append({
                    "name": skill,
                    "yearsExperience": None,
                    "matchType": "Explicit"
                })
        
        # Standard Mandatory Questions (Always present)
        standard_questions = [
            "Are you actively looking for new opportunities?",
            "What is your current location?",
            "Are you open to relocation for this role?",
            "What is your visa status?",
            "What is your expected hourly/salary rate?"
        ]
        
        # Standard Mandatory Filters (Always present)
        standard_filters = [
            "Must be actively job seeking",
            "Must be in commutable distance or willing to relocate",
            "Must be willing to relocate if required",
            "Must have valid work authorization",
            "Rate must be within budget"
        ]

        # Get LLM generated questions/filters
        llm_questions = result.get("questions", [])
        llm_filters = result.get("filters", [])
        
        # Clean up LLM questions - remove duplicates of standard questions
        unique_llm_questions = []
        unique_llm_filters = []
        
        for i, q in enumerate(llm_questions):
            # Check similarity to standard questions (simple substring check)
            is_duplicate = any(std.lower() in q.lower() for std in standard_questions)
            if not is_duplicate:
                unique_llm_questions.append(q)
                # Add corresponding filter if available, or generate generic one
                if i < len(llm_filters):
                    unique_llm_filters.append(llm_filters[i])
                else:
                    unique_llm_filters.append(f"Must provide satisfactory answer regarding {q}")

        # Combine: Standard First + LLM Specifics
        final_questions = standard_questions + unique_llm_questions
        final_filters = standard_filters + unique_llm_filters
        
        return {
            "skills": skills[:15],  # Limit to 15 skills
            "education": result.get("education", ""),
            "questions": final_questions, 
            "filters": final_filters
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
                "Rate must be within budget"
            ]
        }

llm_parser_service = LLMParserService()
