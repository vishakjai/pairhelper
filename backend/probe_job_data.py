import asyncio
import os
import httpx
from dotenv import load_dotenv
import json

# Load env from .env file
load_dotenv("backend/.env")

JOBDIVA_API_URL = os.getenv("JOBDIVA_API_URL")
JOBDIVA_CLIENT_ID = os.getenv("JOBDIVA_CLIENT_ID")
JOBDIVA_USERNAME = os.getenv("JOBDIVA_USERNAME")
JOBDIVA_PASSWORD = os.getenv("JOBDIVA_PASSWORD")

async def probe_job(job_id):
    async with httpx.AsyncClient() as client:
        # Authenticate (Mirroring jobdiva_service.py)
        auth_url = f"{JOBDIVA_API_URL}/api/authenticate"
        params = {
            "clientid": JOBDIVA_CLIENT_ID,
            "username": JOBDIVA_USERNAME,
            "password": JOBDIVA_PASSWORD
        }
        print("Authenticating...")
        auth_resp = await client.get(auth_url, params=params)
        
        if auth_resp.status_code != 200:
            print(f"Auth failed: {auth_resp.text}")
            return
            
        token = auth_resp.text.replace('"', '')
        headers = {"Authorization": f"Bearer {token}"}
        
        # Search Job (Mirroring jobdiva_service.py)
        search_url = f"{JOBDIVA_API_URL}/apiv2/jobdiva/SearchJob"
        # Try both Ref and ID strategies to be sure
        payload = {
            "jobdivaref": job_id,
            "maxReturned": 1
        }
        
        print(f"Searching for {job_id} using JobDivaRef...")
        resp = await client.post(search_url, json=payload, headers=headers)
        
        if resp.status_code == 200:
            data = resp.json()
            jobs = data if isinstance(data, list) else data.get("data", [])
            
            if jobs:
                job = jobs[0]
                print(f"\n--- Job {job_id} Keys & Values ---")
                
                print("\n[ALL FIELDS]:")
                for k, v in job.items():
                    print(f"{k}: {v}")
                        
                print("\n[User Fields Detail]:")
                # Check for user fields specifically
                if "user fields" in job:
                    print(json.dumps(job["user fields"], indent=2))
                if "userValues" in job:
                    print(json.dumps(job["userValues"], indent=2))
                
                print("\n[Company Fields]:")
                print(f"Company: {job.get('company')}")
                print(f"VMS WebSite: {job.get('vmsWebSite')}")
                print(f"End Client Name (User Field): {job.get('user fields', {}).get('End Client Name')}")
                
                print("\n[Rates]:")
                print(f"Pay Rate: {job.get('minimum rate')} - {job.get('maximum rate')} {job.get('pay rate currency')}")
                print(f"Bill Rate: {job.get('minimum bill rate')} - {job.get('maximum bill rate')} {job.get('bill rate currency')}")
                
                # Check Detail Endpoint content
                job_internal_id = job.get("id")
                if job_internal_id:
                     print(f"\n[Checking Detail Endpoint for ID: {job_internal_id}]")
                     detail_url = f"{JOBDIVA_API_URL}/api/job/{job_internal_id}"
                     det_resp = await client.get(detail_url, headers=headers)
                     if det_resp.status_code == 200:
                         det_json = det_resp.json()
                         print("\n[DETAIL ENDPOINT FIELDS (Diff from Search)]:")
                         for k, v in det_json.items():
                             if k not in job: # Only new keys
                                 print(f"{k}: {v}")
                             elif det_json[k] != job[k] and "description" not in k.lower():
                                 print(f"{k} (CHANGED): {det_json[k]}")
                         
                         # Check user fields in detail
                         if "user fields" in det_json:
                             print("\n[Detail User Fields]:")
                             print(json.dumps(det_json["user fields"], indent=2))
                     else:
                         print(f"Detail call failed: {det_resp.status_code}")
            else:
                 print("No jobs found with that ref.")
                 
        else:
             print(f"Search failed: {resp.status_code}")

if __name__ == "__main__":
    asyncio.run(probe_job("26-01904"))
