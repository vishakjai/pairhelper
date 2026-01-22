import asyncio
import sys
sys.path.append('/Users/vishak/Projects/Skunkworks/PAIRHelper/backend')

from services.jobdiva_service import jobdiva_service

async def test_job_fetch():
    print("Testing JobDiva connection...")
    print(f"API URL: {jobdiva_service.api_url}")
    print(f"Client ID: {jobdiva_service.client_id}")
    print(f"Username: {jobdiva_service.username}")
    print()
    
    # Test authentication
    token = await jobdiva_service.authenticate()
    if token:
        print(f"✅ Authentication successful! Token: {token[:50]}...")
    else:
        print("❌ Authentication failed!")
        return
    
    # Test fetching a job
    job_id = "26-01904"
    print(f"\nFetching job {job_id}...")
    job = await jobdiva_service.get_job_by_id(job_id)
    
    if job:
        print(f"✅ Job found!")
        print(f"Title: {job.get('title')}")
        print(f"Company: {job.get('companyName')}")
        print(f"Location: {job.get('location')}")
        print(f"Description length: {len(job.get('description', ''))}")
    else:
        print("❌ Job not found!")

if __name__ == "__main__":
    asyncio.run(test_job_fetch())
