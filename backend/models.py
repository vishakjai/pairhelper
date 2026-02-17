from pydantic import BaseModel
from typing import List, Optional, Literal
from datetime import datetime

# Match types
MatchType = Literal['Explicit', 'Similar']

class Skill(BaseModel):
    id: Optional[str] = None
    name: str
    matchType: MatchType = 'Explicit'
    yearsExperience: Optional[int] = None

class RequirementSnapshot(BaseModel):
    jobDivaId: str
    jobTitle: str
    description: str
    skills: List[Skill]
    education: str
    postingDescription: Optional[str] = None
    clientCompany: Optional[str] = None
    location: Optional[str] = None
    questions: Optional[List[str]] = []
    filters: Optional[List[str]] = []
    payRateMin: Optional[float] = None
    payRateMax: Optional[float] = None
    payRateCurrency: Optional[str] = None
    billRateMin: Optional[float] = None
    billRateMax: Optional[float] = None
    billRateCurrency: Optional[str] = None
    onsiteFlexibility: Optional[str] = None
    domainExperience: Optional[List[str]] = []
    recentJobExperience: Optional[List[str]] = []
    generatedAt: datetime

class ParseJobRequest(BaseModel):
    jobDivaId: str

class ParseJobResponse(BaseModel):
    jobDivaId: str
    jobTitle: str
    description: str
    skills: List[Skill]
    education: str
    postingDescription: Optional[str] = None
    clientCompany: Optional[str] = None
    location: Optional[str] = None
    questions: Optional[List[str]] = []
    filters: Optional[List[str]] = []
    payRateMin: Optional[float] = None
    payRateMax: Optional[float] = None
    payRateCurrency: Optional[str] = None
    billRateMin: Optional[float] = None
    billRateMax: Optional[float] = None
    billRateCurrency: Optional[str] = None
    onsiteFlexibility: Optional[str] = None
    domainExperience: Optional[List[str]] = []
    recentJobExperience: Optional[List[str]] = []
    generatedAt: datetime
