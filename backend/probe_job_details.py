
import asyncio
import os
import httpx
from dotenv import load_dotenv
from pathlib import Path
import json

# Load .env
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

API_URL = os.getenv("JOBDIVA_API_URL")
CLIENT_ID = os.getenv("JOBDIVA_CLIENT_ID")
USERNAME = os.getenv("JOBDIVA_USERNAME")
PASSWORD = os.getenv("JOBDIVA_PASSWORD")

async def main():
    if not all([API_URL, CLIENT_ID, USERNAME, PASSWORD]):
        print("Error: Missing env vars")
        return

    # Authenticate
    auth_url = f"{API_URL}/api/authenticate"
    params = {
        "clientid": CLIENT_ID,
        "username": USERNAME,
        "password": PASSWORD
    }
    
    async with httpx.AsyncClient() as client:
        print("Authenticating...")
        resp = await client.get(auth_url, params=params)
        if resp.status_code != 200:
            print(f"Auth failed: {resp.text}")
            return
        
        token = resp.text.replace('"', '')
        print("Authenticated.")
        
        headers = {"Authorization": f"Bearer {token}"}
        
        # Search for job 26-01904
        job_id = "26-01904"
        url = f"{API_URL}/apiv2/jobdiva/SearchJob"
        
        print(f"Searching for {job_id} via jobdivaref...")
        payload = {"jobdivaref": job_id, "maxReturned": 1}
        
        resp = await client.post(url, json=payload, headers=headers)
        data = resp.json()
        
        jobs = []
        if isinstance(data, list):
            jobs = data
        elif isinstance(data, dict) and "data" in data:
            jobs = data["data"]
            
        if not jobs:
            print("No jobs found with jobdivaref. Trying fallback...")
             # Fallback logic if needed, but let's see if we get it first
        
        if jobs:
            job = jobs[0]
            print(f"\n--- Job Keys for {job_id} ---")
            keys = sorted(list(job.keys()))
            for k in keys:
                print(f"- {k}")
                
            print("\n--- Potential Description Fields ---")
            for k, v in job.items():
                if "desc" in k.lower() or "posting" in k.lower():
                    print(f"[{k}]: {str(v)[:100]}...") # Print first 100 chars
        else:
            print("Job not found.")

if __name__ == "__main__":
    asyncio.run(main())
