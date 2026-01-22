// TypeScript interfaces for RecruitBot Remarks Builder

export type MatchType = 'Explicit' | 'Similar';

export interface Skill {
    id: string; // For list management
    name: string;
    matchType: MatchType;
    yearsExperience?: number;
}

export interface RequirementSnapshot {
    jobDivaId: string;
    jobTitle: string;
    description: string;
    postingDescription?: string;
    clientCompany?: string;
    skills: Skill[];
    education: string;
    questions?: string[];
    filters?: string[];
    generatedAt: Date;
}

export interface RemarksPayload {
    reqId: string;
    resumeFilters: string[];
    screenQuestions: string[];
    screenFilters: string[];
}

export type WorkAuthType = 'C2C' | 'W2';
export type VisaType = 'US Citizen' | 'Green Card' | 'OPT' | 'CPT' | 'H1B' | 'TN';
export type ResumeUpdatePeriod = '6mo' | '12mo' | '24mo';

export interface IngestFormData {
    jobDivaId: string;
    recruiterEmails?: string;
}

export interface Question {
    id: string;
    text: string;
}

export interface Filter {
    id: string;
    text: string;
    linkedQuestionId: string; // Maps to Question.id
}

export interface RemarksFormData {
    ingestData: IngestFormData;
    skills: Skill[];
    education: string;
    customerName: string; // For the locked mandatory filter
    questions: Question[];
    filters: Filter[];
}
