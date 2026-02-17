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
    location?: string;
    skills: Skill[];
    education: string;
    questions?: string[];
    filters?: string[];
    payRateMin?: number;
    payRateMax?: number;
    payRateCurrency?: string;
    billRateMin?: number;
    billRateMax?: number;
    billRateCurrency?: string;
    onsiteFlexibility?: string;
    domainExperience?: string[];
    recentJobExperience?: string[];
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
    resumeFreshness?: string; // e.g. "6 months"
    evergreenJob: boolean;
    workAuth: string[];
}

export interface Question {
    id: string;
    text: string;
}

export interface Filter {
    id: string;
    text: string;
    linkedQuestionId?: string; // Maps to Question.id
}

export interface RemarksFormData {
    ingestData: IngestFormData;
    skills: Skill[];
    education: string;
    customerName: string; // Keep for reference, but UI will use editable filter
    customerCriteria: string; // Editable text for "must not be employed with..."
    domainExperience: string[]; // List of domain strings
    recentJobExperience: string[]; // List of experience strings
    questions: Question[];
    resumeFilters: Filter[];
    screeningFilters: Filter[];
}
