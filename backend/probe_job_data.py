import asyncio
import os
import httpx
from dotenv import load_dotenv

# Load env from .env file
load_dotenv(".env")

JOBDIVA_API_URL = os.getenv("JOBDIVA_API_URL")
JOBDIVA_CLIENT_ID = int(os.getenv("JOBDIVA_CLIENT_ID"))
JOBDIVA_USERNAME = os.getenv("JOBDIVA_USERNAME")
JOBDIVA_PASSWORD = os.getenv("JOBDIVA_PASSWORD")

async def probe_job(job_id):
    async with httpx.AsyncClient() as client:
        # Authenticate
        auth_url = f"{JOBDIVA_API_URL}/api/authenticate"
        auth_payload = {
            "clientId": JOBDIVA_CLIENT_ID,
            "username": JOBDIVA_USERNAME,
            "password": JOBDIVA_PASSWORD,
        }
        print("Authenticating...")
        auth_resp = await client.post(auth_url, json=auth_payload)
        if auth_resp.status_code != 200:
            print(f"Auth failed: {auth_resp.text}")
            return
        token = auth_resp.json().get("token")
        headers = {"Authorization": f"Bearer {token}"}
        
        # Search Job
        search_url = f"{JOBDIVA_API_URL}/api/job/search"
        payload = {
            "jobdivaref": job_id,
            "maxReturned": 1
        }
        print(f"Searching for {job_id}...")
        resp = await client.post(search_url, json=payload, headers=headers)
        
        if resp.status_code == 200:
            data = resp.json()
            jobs = data if isinstance(data, list) else data.get("data", [])
            if jobs:
                job = jobs[0]
                print(f"\n--- Job {job_id} Data ---")
                print(f"ID: {job.get('id')}")
                print(f"Ref: {job.get('jobdivaref')}")
                
                jd = job.get('job description', '')
                pd = job.get('posting description', '')
                
                print(f"\n[Job Description length]: {len(jd)}")
                print(f"[Posting Description length]: {len(pd)}")
                
                if not pd:
                    print("Posting Description is EMPTY/None")
                elif pd.strip() == jd.strip():
                     print("Posting Description is IDENTICAL to Job Description")
                else:
                    print(f"Posting Description (first 100 chars): {pd[:100]}...")
            else:
                print("Job not found in search results")
        else:
             print(f"Search failed: {resp.status_code}")

if __name__ == "__main__":
    asyncio.run(probe_job("26-01904"))
