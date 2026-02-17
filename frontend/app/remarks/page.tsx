'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Copy, Check } from 'lucide-react'
import SkillsList from '@/components/SkillsList'
import EditableCriteriaList from '@/components/EditableCriteriaList'
import { generateClipboardText } from '@/lib/utils'
import type {
    IngestFormData,
    RequirementSnapshot,
    Skill,
    Question,
    Filter,
    RemarksFormData
} from '@/types'

// Helper to generate Standard Sequence based on Ingest/Job Data
const generateStandardSequence = (ingest: IngestFormData, job: RequirementSnapshot): { questions: Question[], filters: Filter[] } => {
    const questions: Question[] = []
    const filters: Filter[] = []

    const addPair = (qText: string, fText?: string) => {
        const id = crypto.randomUUID()
        questions.push({ id, text: qText })
        if (fText) {
            filters.push({ id: crypto.randomUUID(), text: fText, linkedQuestionId: id })
        }
    }

    // 1. Actively Looking (Always)
    addPair("Are you actively looking for a new job?", "Must be actively looking")

    // 2. Current Role (Always)
    addPair("May i know your current role and responsibilities.")

    // 3. Top 4 Skills (Always)
    addPair("What are your top 4 technical skills?")

    // 4. Hourly Rate (Always)
    let payFilter = "Rate must be within budget"
    if (job.payRateMax) {
        const cap = Math.round(Number(job.payRateMax) * 1.10)
        payFilter = `Must be within budget (Max: ~ $${cap}/hr)`
    }
    addPair("What is your expected hourly rate (U.S.D)?", payFilter)

    // 5. Current Location (Always)
    addPair("What is your current location?")

    // 6. Currently Working (Always)
    addPair("Are you currently working?")

    // Check Remote Status
    const flexibility = (job.onsiteFlexibility || '').toLowerCase()
    const isRemote = flexibility.includes('remote') || flexibility.includes('100%') ||
        (job.location || '').toLowerCase().includes('remote') ||
        (job.description || '').toLowerCase().includes('remote')

    // 7 & 8. Onsite/Relo (Only if NOT Remote)
    if (!isRemote) {
        const loc = job.location || "the office"
        addPair(`Are you open to work onsite? (${loc})`, "Must be open to working onsite")
        addPair("Are you willing to relocate?", "Must be willing to relocate if required")
    }

    // 9. Auth (Always)
    addPair(
        "Are you legally authorized to work in the United States for any employer without requiring current or future visa sponsorship?",
        "Must be legally authorized to work in the United States for any employer without requiring current or future visa sponsorship"
    )

    // 10. W2 Direct check (Ask if role NEEDS W2 i.e. no C2C)
    // Interpretation: If C2C is NOT in the allowed workAuth list, then it's a W2-only role.
    const allowsC2C = ingest.workAuth.includes('C2C')
    if (!allowsC2C) {
        addPair(
            "Would you be able to accept W-2 employment directly with Pyramid without the involvement of any other agency?",
            "Must be able to accept W-2 employment directly with Pyramid without the involvement of any other agency"
        )
    }

    // 11. Docs (Always)
    addPair("If hired, can you provide documentation establishing your identity and authorization to work in the United States as required by law?")

    // 12. C2H (Always)
    addPair("Are you open for contract to hire position?", "Must be open for contract to hire")

    return { questions, filters }
}

export default function RemarksPage() {
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [ingestData, setIngestData] = useState<IngestFormData | null>(null)
    const [snapshot, setSnapshot] = useState<RequirementSnapshot | null>(null)

    // Section A State
    const [skills, setSkills] = useState<Skill[]>([])
    const [education, setEducation] = useState('')
    const [customerName, setCustomerName] = useState('')
    const [customerCriteria, setCustomerCriteria] = useState('')
    const [domainExperience, setDomainExperience] = useState<string[]>([])
    const [recentJobExperience, setRecentJobExperience] = useState<string[]>([])

    // Unified Section B & C State
    const [questions, setQuestions] = useState<Question[]>([])
    const [resumeFilters, setResumeFilters] = useState<Filter[]>([])
    const [screeningFilters, setScreeningFilters] = useState<Filter[]>([])

    // Customer Filter Toggle
    const [useCustomerFilter, setUseCustomerFilter] = useState(true)

    const [copied, setCopied] = useState(false)
    const [remarksText, setRemarksText] = useState('')

    // Generate Payload helper
    const getPayload = (): RemarksFormData | null => {
        if (!ingestData) return null
        return {
            ingestData,
            skills,
            education,
            customerName,
            customerCriteria,
            domainExperience,
            recentJobExperience,
            questions,
            resumeFilters,
            screeningFilters
        }
    }

    // Auto-regeneration whenever dependencies change
    useEffect(() => {
        const payload = getPayload()
        if (payload) {
            const text = generateClipboardText(payload, useCustomerFilter)
            setRemarksText(text)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [questions, resumeFilters, screeningFilters, skills, education, domainExperience, recentJobExperience, customerCriteria, useCustomerFilter, ingestData])

    const handleRegenerate = () => {
        const payload = getPayload()
        if (payload) {
            const text = generateClipboardText(payload, useCustomerFilter)
            setRemarksText(text)
        }
    }

    const handleQuestionsUpdate = (newQs: Question[]) => {
        setQuestions(newQs)
    }

    const handleResumeFiltersUpdate = (newFs: Filter[]) => {
        setResumeFilters(newFs)
    }

    const handleScreeningFiltersUpdate = (newFs: Filter[]) => {
        setScreeningFilters(newFs)
    }

    useEffect(() => {
        setMounted(true)

        // Load data from sessionStorage
        const ingestStr = sessionStorage.getItem('ingestData')
        const snapshotStr = sessionStorage.getItem('jobSnapshot')

        if (!ingestStr || !snapshotStr) {
            router.push('/')
            return
        }

        const ingestData: IngestFormData = JSON.parse(ingestStr)
        const snapshot: RequirementSnapshot = JSON.parse(snapshotStr)

        setIngestData(ingestData)
        setSnapshot(snapshot) // Store snapshot in state for reactive access

        // Initial setup of Master State (only if not already set)
        if (skills.length === 0) {
            const loadedSkills = (snapshot.skills || []).map(s => ({
                ...s,
                id: s.id || crypto.randomUUID(),
                yearsExperience: s.yearsExperience || 1 // Set default to 1 if not present
            }))
            setSkills(loadedSkills)
            setEducation(snapshot.education || '')
            setCustomerName(snapshot.clientCompany || 'Client Company')
            const company = snapshot.clientCompany || '[Customer Name]'
            setCustomerCriteria(`Candidate must NOT be employed with or contracting for ${company}`)
            setDomainExperience(snapshot.domainExperience || [])
            setRecentJobExperience(snapshot.recentJobExperience || [])
        }
    }, [router, skills.length]);

    // REACTIVE SYNC: Update the 3 sections whenever Master State changes
    useEffect(() => {
        if (!mounted || !ingestData || !snapshot) return;

        // --- 1. GENERATE RESUME FILTERS ---
        const resumeFiltersList: Filter[] = []
        skills.forEach(skill => {
            const years = skill.yearsExperience || 1
            const text = `Minimum ${years} years of work experience with '${skill.name}'`
            resumeFiltersList.push({ id: crypto.randomUUID(), text })
        })

        domainExperience.forEach(d => {
            resumeFiltersList.push({ id: crypto.randomUUID(), text: `Must have domain experience in: ${d}` })
        })

        recentJobExperience.forEach(r => {
            resumeFiltersList.push({ id: crypto.randomUUID(), text: `Recent experience required: ${r}` })
        })

        if (education) {
            const eduText = education.toLowerCase().includes('required') ? education : `${education} required`
            resumeFiltersList.push({ id: crypto.randomUUID(), text: eduText })
        }

        if (useCustomerFilter && customerCriteria) {
            resumeFiltersList.push({ id: crypto.randomUUID(), text: customerCriteria })
        }

        setResumeFilters(resumeFiltersList)

        // --- 2. GENERATE SCREENING QUESTIONS ---
        const standard = generateStandardSequence(ingestData, snapshot)

        // Transform Technical Questions
        const llmTechQuestions: Question[] = (snapshot.questions || []).map((q: string) => {
            const matchedSkill = skills.find(s => q.toLowerCase().includes(s.name.toLowerCase()))
            let text = q
            if (matchedSkill) {
                const years = matchedSkill.yearsExperience || 1
                text = `Do you have at least ${years} years of ${matchedSkill.name} experience?`
            } else {
                const skillMatch = q.match(/with\s+([A-Za-z0-9\.\+\#]+)/i)
                if (skillMatch) text = `Do you have experience with ${skillMatch[1]}?`
            }
            return { id: crypto.randomUUID(), text }
        })

        setQuestions([...standard.questions, ...llmTechQuestions])

        // --- 3. GENERATE SCREENING FILTERS ---
        // LLM filters rephrased with specific user logic
        const techFilters: Filter[] = (snapshot.filters || []).map((f: string, i: number) => {
            const matchedSkill = skills.find(s => f.toLowerCase().includes(s.name.toLowerCase()))
            let text = f
            if (matchedSkill) {
                const years = matchedSkill.yearsExperience || 1
                text = `Must have at least ${years} number of years of experience in ${matchedSkill.name}`
            }
            return { id: crypto.randomUUID(), text }
        })

        setScreeningFilters([...standard.filters, ...techFilters])

    }, [mounted, ingestData, snapshot, skills, education, domainExperience, recentJobExperience, customerCriteria, useCustomerFilter]);

    const handleCopyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(remarksText)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (error) {
            console.error('Failed to copy:', error)
            alert('Failed to copy to clipboard')
        }
    }

    if (!mounted || !ingestData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-slate-600">Loading...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <Button
                        variant="ghost"
                        onClick={() => router.push('/')}
                        className="mb-4"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Ingest
                    </Button>

                    <div className="bg-white rounded-lg shadow-sm p-4 border">
                        <h1 className="text-2xl font-bold text-slate-900">Remarks Builder</h1>
                        <div className="mt-2 text-sm">
                            <div>
                                <span className="text-slate-600">JobDiva Req:</span>{' '}
                                <span className="font-medium">{ingestData.jobDivaId}</span>
                                <span className="mx-2 text-slate-300">|</span>
                                <span className="text-slate-600">Customer:</span>{' '}
                                <span className="font-medium">{customerName}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6 mb-8">
                    {/* MASTER SECTION: Requirement and Matching Criteria */}
                    <section className="bg-white rounded-lg shadow-sm border p-6">
                        <div className="mb-6 border-b border-slate-100 pb-4">
                            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Requirement and Matching Criteria</h2>
                            <p className="text-sm text-slate-500 mt-1">Updates here will automatically propagate to the screening sections below.</p>
                        </div>
                        <SkillsList
                            skills={skills}
                            education={education}
                            customerCriteria={customerCriteria}
                            domainExperience={domainExperience}
                            recentJobExperience={recentJobExperience}
                            onSkillsChange={setSkills}
                            onEducationChange={setEducation}
                            onCustomerCriteriaChange={setCustomerCriteria}
                            onDomainExperienceChange={setDomainExperience}
                            onRecentJobExperienceChange={setRecentJobExperience}
                            useCustomerFilter={useCustomerFilter}
                            onUseCustomerFilterChange={setUseCustomerFilter}
                        />
                    </section>

                    {/* Section 1: Resume shortlist – hard filters */}
                    <section className="bg-white rounded-lg shadow-sm border p-6">
                        <EditableCriteriaList
                            title="1. Resume shortlist – hard filters"
                            items={resumeFilters}
                            onUpdate={handleResumeFiltersUpdate}
                            addButtonText="Add Resume Filter"
                        />
                    </section>

                    {/* Section 2: Screening Questions */}
                    <section className="bg-white rounded-lg shadow-sm border p-6">
                        <EditableCriteriaList
                            title="2. Screening Questions"
                            items={questions}
                            onUpdate={handleQuestionsUpdate}
                            addButtonText="Add Question"
                        />
                    </section>

                    {/* Section 3: Screening – Hard Filters */}
                    <section className="bg-white rounded-lg shadow-sm border p-6">
                        <EditableCriteriaList
                            title="3. Screening – Hard Filters"
                            items={screeningFilters}
                            onUpdate={handleScreeningFiltersUpdate}
                            addButtonText="Add Screening Filter"
                        />
                    </section>
                </div>

                {/* Editable Remarks Preview */}
                <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-slate-200 mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-slate-900">Consolidated Remarks</h3>
                            <p className="text-sm text-slate-600 mt-1">
                                Review and edit the formatted remarks before copying to RecruitBot
                            </p>
                        </div>
                        <Button
                            onClick={handleRegenerate}

                            className="bg-blue-600 text-white hover:bg-blue-700 font-bold px-6"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="mr-2"
                            >
                                <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                                <path d="M3 3v5h5" />
                                <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                                <path d="M16 16h5v5" />
                            </svg>
                            Regenerate Remarks
                        </Button>
                    </div>
                    <textarea
                        value={remarksText}
                        onChange={(e) => setRemarksText(e.target.value)}
                        className="w-full h-96 p-4 border rounded-md font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Formatted remarks will appear here..."
                    />
                    <p className="text-xs text-slate-500 mt-2">
                        💡 You can edit the text above directly before copying. Changes are not saved to the sections above.
                    </p>
                </div>

                {/* Copy Button */}
                <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-blue-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-slate-900">Ready to Deploy?</h3>
                            <p className="text-sm text-slate-600 mt-1">
                                Copy the formatted remarks to your clipboard for RecruitBot
                            </p>
                        </div>
                        <Button
                            onClick={handleCopyToClipboard}
                            size="lg"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-8"
                        >
                            {copied ? (
                                <>
                                    <Check className="h-5 w-5 mr-2" />
                                    Copied!
                                </>
                            ) : (
                                <>
                                    <Copy className="h-5 w-5 mr-2" />
                                    Copy to RecruitBot
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
