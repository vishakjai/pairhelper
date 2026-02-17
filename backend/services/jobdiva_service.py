import os
import time
import httpx
import logging
from pathlib import Path
from dotenv import load_dotenv
from typing import Optional, Dict, Any
from html import unescape

# Load .env from backend root
env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class JobDivaService:
    def __init__(self):
        self.api_url = os.getenv("JOBDIVA_API_URL")
        self.client_id = os.getenv("JOBDIVA_CLIENT_ID") 
        self.username = os.getenv("JOBDIVA_USERNAME")
        self.password = os.getenv("JOBDIVA_PASSWORD")
        
        self.cached_token = None
        self.token_expiry = 0

    async def authenticate(self) -> str:
        """Authenticate with JobDiva and return JWT token."""
        if self.cached_token and time.time() < self.token_expiry:
            return self.cached_token

        if not all([self.api_url, self.client_id, self.username, self.password]):
            logger.error("JobDiva credentials missing in .env")
            return None

        auth_url = f"{self.api_url}/api/authenticate"
        params = {
            "clientid": self.client_id,
            "username": self.username,
            "password": self.password
        }

        try:
            async with httpx.AsyncClient() as client:
                logger.info(f"Authenticating to JobDiva: {self.username}")
                response = await client.get(auth_url, params=params)
                
                if response.status_code != 200:
                    logger.error(f"JobDiva Auth Failed: {response.status_code} - {response.text}")
                    return None
                
                token = response.text.replace('"', '')  # Clean potentially quoted token
                if len(token) < 10:
                    raise ValueError("Invalid token received")

                self.cached_token = token
                self.token_expiry = time.time() + (23 * 3600)  # 23 hours expiry
                return token

        except Exception as e:
            logger.error(f"JobDiva Auth Exception: {repr(e)}")
            return None

    def _decode_html(self, text: Optional[str]) -> str:
        if not text:
            return ""
        return unescape(str(text))

    def _parse_assigned_users(self, users_field: str) -> Dict[str, Any]:
        """
        Parses the messy 'users(last name | first name | role(s))' string.
        Format: "[LastName | FirstName | (Role) | ID |(), ...]"
        """
        if not users_field:
            return {"primaryRecruiter": "", "assignedUsers": []}

        clean_field = users_field.strip("[]")
        entries = clean_field.split(", ")
        
        assigned_users = []
        primary_recruiter = ""
        
        for entry in entries:
            parts = [p.strip() for p in entry.split("|")]
            if len(parts) >= 4:
                last_name, first_name, roles_str, user_id = parts[0], parts[1], parts[2], parts[3]
                full_name = f"{first_name} {last_name}".strip()
                
                # Check for (PR) = Primary Recruiter
                roles = roles_str.replace("(", "").replace(")", "")
                
                user_obj = {"name": full_name, "role": roles, "userId": user_id}
                assigned_users.append(user_obj)
                
                if "PR" in roles:
                    primary_recruiter = full_name
        
        return {"primaryRecruiter": primary_recruiter, "assignedUsers": assigned_users}

    def _extract_onsite_flexibility(self, job_data: Dict[str, Any]) -> str:
        """
        Extract onsite/remote flexibility from job data.
        Checks multiple possible field names and patterns.
        """
        # Common field names that might contain remote/onsite info
        possible_fields = [
            "onsite flexibility",
            "work location",
            "location type", 
            "remote option",
            "telecommute",
            "work arrangement",
            "flexibility"
        ]
        
        # Check each possible field
        for field in possible_fields:
            value = job_data.get(field)
            if value and isinstance(value, str) and value.strip():
                return value.strip()
        
        # Check address/city for explicit 'Remote'
        address = (job_data.get("address1") or "").lower()
        city = (job_data.get("city") or "").lower()
        
        if "remote" in address or "remote" in city:
            return "Remote"

        # Heuristic: If specific physical address is present, and no "Remote" keyword found above, assume Onsite
        # (User reported '0% Remote' jobs often have specific addresses but missing explicit flexibility fields)
        if job_data.get("address1") and job_data.get("city") and job_data.get("state"):
             return "Onsite"

        # Fallback: Check if job title or description hints at remote
        title = (job_data.get("job title") or "").lower()
        if "remote" in title:
            return "Remote"
        
        return "Unspecified"


    async def get_job_by_id(self, job_id: str) -> Optional[Dict[str, Any]]:
        """Fetch a specific job by ID from JobDiva."""
        token = await self.authenticate()
        if not token:
            return None

        # Try to determine if this is a Reference Number (has hyphen) or internal ID
        is_ref_number = "-" in job_id
        
        url = f"{self.api_url}/apiv2/jobdiva/SearchJob"
        
        # Primary search strategy
        if is_ref_number:
            logger.info(f"Searching by Reference Number: {job_id}")
            payload = {
                "jobdivaref": job_id, 
                "maxReturned": 1
            }
        else:
            # Assume numeric internal ID
            numeric_id = job_id.replace("-", "")
            logger.info(f"Searching by Job Order ID: {numeric_id}")
            payload = {
                "jobOrderId": int(numeric_id),
                "maxReturned": 1
            }

        logger.info(f"Fetching job {job_id} from JobDiva")

        try:
            async with httpx.AsyncClient() as client:
                headers = {"Authorization": f"Bearer {token}"}
                response = await client.post(url, json=payload, headers=headers)
                
                # If primary search failed or returned empty, try fallback
                jobs_list = []
                if response.status_code == 200:
                    data = response.json()
                    if isinstance(data, list):
                        jobs_list = data
                    elif isinstance(data, dict) and "data" in data:
                        jobs_list = data.get("data", [])
                
                # IMPORTANT: For reference number search, sometimes we need to search specifically by that ref
                # If we found nothing yet and it's a ref number, try alternate search strategies if needed
                # (The current probe script showed jobdivaref works best for refs like 26-01904)

                # Fallback: If searching by ref failed, try numeric ID stripping hyphens
                if not jobs_list and is_ref_number:

                    numeric_id = job_id.replace("-", "")
                    logger.info(f"Ref search failed, falling back to numeric ID: {numeric_id}")
                    fallback_payload = {
                        "jobOrderId": int(numeric_id),
                        "maxReturned": 1
                    }
                    response = await client.post(url, json=fallback_payload, headers=headers)
                    if response.status_code == 200:
                         data = response.json()
                         if isinstance(data, list):
                             jobs_list = data

                if not jobs_list:
                    # Final fallback: Direct ID endpoint
                    numeric_id = job_id.replace("-", "")
                    detail_url = f"{self.api_url}/api/job/{numeric_id}"
                    detail_response = await client.get(detail_url, headers=headers)
                    
                    if detail_response.status_code == 200:
                        j = detail_response.json()
                    else:
                        logger.warning(f"Job {job_id} not found in JobDiva (tried ref, ID, and direct)")
                        return None
                else:
                    j = jobs_list[0]


                
                # Parse users
                users_str = j.get("users(last name | first name | role(s))", "")
                parsed_users = self._parse_assigned_users(users_str)
                assigned_users = parsed_users["assignedUsers"]
                primary_recruiter = parsed_users["primaryRecruiter"]

                # Get title for LLM parsing
                title = j.get("job title") or j.get("title") or "Untitled"
                
                # Get descriptions separately
                raw_job_desc = j.get("job description") or j.get("description") or ""
                raw_posting_desc = j.get("posting description") or ""
                
                logger.info(f"Descriptions found: Job Content ({len(raw_job_desc)} chars), Posting Content ({len(raw_posting_desc)} chars)")
                
                description = self._decode_html(raw_job_desc)
                posting_description = self._decode_html(raw_posting_desc) if raw_posting_desc else None
                
                # Logic: Use Posting Description if available, else Job Description
                final_description = posting_description if (posting_description and posting_description.strip()) else description

                # Extract Financials EARLY to pass to LLM
                pay_rate_min = j.get("minimum rate")
                pay_rate_max = j.get("maximum rate")
                pay_rate_currency = j.get("pay rate currency")
                bill_rate_min = j.get("minimum bill rate")
                bill_rate_max = j.get("maximum bill rate")
                bill_rate_currency = j.get("bill rate currency")

                # Use LLM to parse primary job description
                llm_data = await self._parse_with_llm(title, final_description, pay_rate_max)
                
                # Map fields
                job_obj = {
                    "id": j.get("id") or numeric_id,
                    "title": title,
                    "description": final_description, # Return the effective description
                    "postingDescription": posting_description,
                    "clientCompany": j.get("company"),
                    "city": j.get("city", ""),
                    "state": j.get("state", ""),
                    "location": f"{j.get('city', '')}, {j.get('state', '')}".strip(", "),
                    "status": j.get("job status") or j.get("status") or "OPEN",
                    "primaryRecruiter": primary_recruiter,
                    "assignedUsers": assigned_users,
                    "dateUpdated": j.get("issue date") or j.get("dateUpdated"),
                    "skills": llm_data.get("skills", []),
                    "education": llm_data.get("education", ""),
                    "questions": llm_data.get("questions", []),
                    "filters": llm_data.get("filters", []),
                    # Financials
                    "payRateMin": pay_rate_min,
                    "payRateMax": pay_rate_max,
                    "payRateCurrency": pay_rate_currency,
                    "billRateMin": bill_rate_min,
                    "billRateMax": bill_rate_max,
                    "billRateCurrency": bill_rate_currency,
                    # Onsite Flexibility - check multiple possible fields
                    "onsiteFlexibility": self._extract_onsite_flexibility(j),
                }
                
                return job_obj

        except Exception as e:
            logger.error(f"Get Job Error: {e}")
            return None

    async def _parse_with_llm(self, title: str, description: str, pay_rate_max: float = None) -> dict:
        """Use LLM to parse job description and extract structured data"""
        from services.llm_parser_service import llm_parser_service
        return await llm_parser_service.parse_job_description(title, description, pay_rate_max)

jobdiva_service = JobDivaService()
