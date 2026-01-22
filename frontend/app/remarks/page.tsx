'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Copy, Check } from 'lucide-react'
import SkillsList from '@/components/SkillsList'
import QuestionsList from '@/components/QuestionsList'
import FiltersList from '@/components/FiltersList'
import { generateClipboardText } from '@/lib/utils'
import type {
    IngestFormData,
    RequirementSnapshot,
    Skill,
    Question,
    Filter,
    RemarksFormData
} from '@/types'

// Default questions for pre-screening
const DEFAULT_QUESTIONS: Question[] = [
    { id: crypto.randomUUID(), text: 'Are you actively looking for new opportunities?' },
    { id: crypto.randomUUID(), text: 'What is your current location?' },
    { id: crypto.randomUUID(), text: 'Are you open to relocation for this role?' },
    { id: crypto.randomUUID(), text: 'What is your visa status?' },
    { id: crypto.randomUUID(), text: 'What is your expected hourly/salary rate?' }
]

export default function RemarksPage() {
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [ingestData, setIngestData] = useState<IngestFormData | null>(null)
    const [skills, setSkills] = useState<Skill[]>([])
    const [education, setEducation] = useState('')
    const [customerName, setCustomerName] = useState('')
    const [questions, setQuestions] = useState<Question[]>(DEFAULT_QUESTIONS)
    const [filters, setFilters] = useState<Filter[]>([])
    const [copied, setCopied] = useState(false)
    const [remarksText, setRemarksText] = useState('')

    // Initial generation only
    useEffect(() => {
        if (!ingestData) return

        const remarksData: RemarksFormData = {
            ingestData,
            skills,
            education,
            customerName,
            questions,
            filters
        }

        const text = generateClipboardText(remarksData)
        setRemarksText(text)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ingestData]) // Only run once on mount/ingest data load

    const handleRegenerate = () => {
        if (!ingestData) return

        const remarksData: RemarksFormData = {
            ingestData,
            skills,
            education,
            customerName,
            questions,
            filters
        }

        const text = generateClipboardText(remarksData)
        setRemarksText(text)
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
        setSkills(snapshot.skills)
        setEducation(snapshot.education)
        setCustomerName(snapshot.clientCompany || 'Client Company')

        // Use LLM-generated questions or fall back to defaults
        const questionsData: Question[] = (snapshot.questions && snapshot.questions.length > 0)
            ? snapshot.questions.map(q => ({ id: crypto.randomUUID(), text: q }))
            : DEFAULT_QUESTIONS

        const filtersData: Filter[] = (snapshot.filters && snapshot.filters.length > 0)
            ? snapshot.filters.map((f, idx) => ({
                id: crypto.randomUUID(),
                text: f,
                linkedQuestionId: questionsData[idx]?.id || questionsData[0]?.id
            }))
            : [
                { id: crypto.randomUUID(), text: 'Must be actively job seeking', linkedQuestionId: DEFAULT_QUESTIONS[0].id },
                { id: crypto.randomUUID(), text: 'Must be in commutable distance or willing to relocate', linkedQuestionId: DEFAULT_QUESTIONS[1].id },
                { id: crypto.randomUUID(), text: 'Must be willing to relocate if required', linkedQuestionId: DEFAULT_QUESTIONS[2].id },
                { id: crypto.randomUUID(), text: 'Must have valid work authorization', linkedQuestionId: DEFAULT_QUESTIONS[3].id },
                { id: crypto.randomUUID(), text: 'Rate must be within budget', linkedQuestionId: DEFAULT_QUESTIONS[4].id },
            ]

        setQuestions(questionsData)
        setFilters(filtersData)
    }, [router])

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
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stacked Layout for Full Width Visibility */}
                <div className="space-y-8 mb-8">
                    <section className="bg-white rounded-lg shadow-sm border p-4">
                        <SkillsList
                            skills={skills}
                            education={education}
                            customerName={customerName}
                            onSkillsChange={setSkills}
                            onEducationChange={setEducation}
                            onCustomerNameChange={setCustomerName}
                        />
                    </section>

                    <section className="bg-white rounded-lg shadow-sm border p-4">
                        <QuestionsList
                            questions={questions}
                            onQuestionsChange={setQuestions}
                        />
                    </section>

                    <section className="bg-white rounded-lg shadow-sm border p-4">
                        <FiltersList
                            filters={filters}
                            questions={questions}
                            onFiltersChange={setFilters}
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
                            variant="outline"
                            className="border-blue-200 text-blue-700 hover:bg-blue-50"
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
