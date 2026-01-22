# RecruitBot Remarks Builder

An internal tool for transforming JobDiva requirements into AI-ready payloads for recruitment automation.

## Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Shadcn/UI Components
- React Hook Form

**Backend:**
- Python FastAPI
- Supabase (PostgreSQL)
- Mock parser (MVP)

## Project Structure

```
PAIRHelper/
├── frontend/              # Next.js application
│   ├── app/              # App router pages
│   │   ├── page.tsx      # Page 1: Requirement Ingest
│   │   ├── remarks/      # Page 2: Remarks Builder
│   │   └── api/          # API routes
│   ├── components/       # React components
│   ├── types/            # TypeScript definitions
│   └── lib/              # Utilities
│
└── backend/              # FastAPI application
    ├── main.py           # FastAPI app
    ├── models.py         # Pydantic models
    └── services/         # Business logic
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Python 3.10+
- Supabase account (for production)

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on **http://localhost:5000**

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Configure environment variables
# Edit .env with your Supabase credentials

# Run the server
uvicorn main:app --reload --port 7000
```

Backend will run on **http://localhost:7000**

## Features

### Page 1: Requirement Ingest
- JobDiva Req Number input
- Recruiter emails (1-5)
- Resume age filter (6mo/12mo/24mo)
- Evergreen job toggle
- Work authorization selection (C2C, W2)
- Visa types multi-select
- Mock API integration

### Page 2: Remarks Builder
- **Section A: Resume Match** - Skills with match types and experience years
- **Section B: Pre-Screen Questions** - Reorderable question list
- **Section C: Pre-Screen Filters** - Logic filters linked to questions
- One-click copy to clipboard in strict format

## Usage Workflow

1. Enter job requirement details on the ingest page
2. Click "Generate Remarks" to extract structured data
3. Edit the three sections as needed on the remarks page:
   - Add/remove/reorder skills
   - Customize screening questions
   - Define screening filters
4. Click "Copy to RecruitBot" to get formatted payload

## API Endpoints

- `GET /` - Health check
- `POST /parse-job` - Parse JobDiva requirement (mock)
- `GET /health` - Detailed health status

## Future Enhancements

- Real NLP-based extraction from JobDiva
- Supabase persistence for requirements
- Authentication and user management
- Batch processing
- Advanced skill matching algorithms

## Development Notes

- MVP uses mock data for job parsing
- Frontend stores data in sessionStorage
- Clipboard format follows strict RecruitBot specification
- Professional, high-density UI for recruiter efficiency
