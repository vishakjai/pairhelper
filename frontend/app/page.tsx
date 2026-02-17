'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, ArrowRight, Info } from 'lucide-react'
import type { IngestFormData, RequirementSnapshot } from '@/types'

const WORK_AUTH_OPTIONS = ['C2C', 'W2', 'H1 Transfer', 'Other']

export default function IngestForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [jobDivaId, setJobDivaId] = useState('')
  const [recruiterEmails, setRecruiterEmails] = useState('')
  const [resumeFreshness, setResumeFreshness] = useState('')
  const [evergreenJob, setEvergreenJob] = useState(false)
  const [workAuth, setWorkAuth] = useState<string[]>([])
  const [error, setError] = useState('')
  const [jobDetails, setJobDetails] = useState<RequirementSnapshot | null>(null)

  const handleWorkAuthChange = (value: string) => {
    setWorkAuth(prev =>
      prev.includes(value)
        ? prev.filter(item => item !== value)
        : [...prev, value]
    )
  }

  // Restore state from sessionStorage on mount
  useEffect(() => {
    const savedJobSnapshot = sessionStorage.getItem('jobSnapshot')
    const savedIngestData = sessionStorage.getItem('ingestData')

    if (savedJobSnapshot) {
      try {
        const snapshot = JSON.parse(savedJobSnapshot)
        setJobDetails(snapshot)
      } catch (e) {
        console.error('Failed to restore job snapshot:', e)
      }
    }

    if (savedIngestData) {
      try {
        const ingestData = JSON.parse(savedIngestData)
        setJobDivaId(ingestData.jobDivaId || '')
        setRecruiterEmails(ingestData.recruiterEmails || '')
        setResumeFreshness(ingestData.resumeFreshness || '')
        setEvergreenJob(ingestData.evergreenJob || false)
        setWorkAuth(ingestData.workAuth || [])
      } catch (e) {
        console.error('Failed to restore ingest data:', e)
      }
    }
  }, [])

  // Save jobDetails to sessionStorage whenever it changes
  useEffect(() => {
    if (jobDetails) {
      sessionStorage.setItem('jobSnapshot', JSON.stringify(jobDetails))
    }
  }, [jobDetails])


  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setJobDetails(null)

    try {
      if (!jobDivaId.trim()) {
        setError('JobDiva Req Number is required')
        setLoading(false)
        return
      }

      // Check regex for valid ID format roughly (optional but good UX)
      // JobDiva IDs are typically "YY-XXXXX" or numeric.
      if (!jobDivaId.includes('-') && isNaN(Number(jobDivaId))) {
        // Relaxed check, just warning
      }

      const response = await fetch('/api/parse-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.APP_PASSCODE || '' }, // Ensure API key is passed if needed, though middleware handles auth cookie. Wait, client fetch goes to Next API route, which adds header.
        body: JSON.stringify({ jobDivaId: jobDivaId.trim() })
      })

      if (!response.ok) {
        const errorData = await response.json()
        if (response.status === 404 || errorData.detail?.includes('not found')) {
          throw new Error(`Job ID "${jobDivaId}" not found in JobDiva. Please check the number.`)
        }
        throw new Error(errorData.detail || 'Failed to fetch job from JobDiva')
      }

      const snapshot: RequirementSnapshot = await response.json()

      // Auto-overwrite logic: If postingDescription exists, it takes precedence.
      if (snapshot.postingDescription) {
        snapshot.description = snapshot.postingDescription
      }

      setJobDetails(snapshot)
    } catch (error: any) {
      console.error('Error:', error)
      setError(error.message || 'Failed to fetch job. Please check the Job ID and try again.')
    } finally {
      setLoading(false)
    }
  }



  const handleProceed = () => {
    if (!jobDetails) return

    // Validation
    const errors = []
    if (!recruiterEmails.trim()) errors.push("At least one Recruiter/HM Email is required.")
    if (workAuth.length === 0) errors.push("Please select at least one Work Authorization type.")

    if (errors.length > 0) {
      setError(errors.join(" "))
      // Scroll to top or show toast? Error state shows at top currently.
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const formData: IngestFormData = {
      jobDivaId: jobDivaId.trim(),
      recruiterEmails: recruiterEmails.trim(),
      resumeFreshness,
      evergreenJob,
      workAuth
    }

    sessionStorage.setItem('ingestData', JSON.stringify(formData))
    sessionStorage.setItem('jobSnapshot', JSON.stringify(jobDetails))
    router.push('/remarks')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">RecruitBot Remarks Builder</h1>
          <p className="text-slate-600">Transform JobDiva requirements into AI-ready payloads</p>
        </div>

        <Card className="shadow-lg mb-6">
          <CardHeader>
            <CardTitle>Fetch Job & Configure</CardTitle>
            <CardDescription>Enter JobDiva details to retrieve requirements</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleFetch} className="space-y-6">

              {/* Row 1: Job ID + Emails */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* JobDiva Req Number */}
                <div>
                  <Label htmlFor="jobDivaId" className="text-sm font-medium">
                    JobDiva Req Number <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex gap-2 mt-1.5">
                    <Input
                      id="jobDivaId"
                      value={jobDivaId}
                      onChange={(e) => setJobDivaId(e.target.value)}
                      placeholder="e.g., 26-01904"
                      className="text-lg flex-1"
                      required
                      autoFocus
                      disabled={loading}
                    />
                    <Button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 w-24"
                      disabled={loading}
                    >
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Fetch'}
                    </Button>
                  </div>
                </div>

                {/* Recruiter Emails */}
                <div>
                  <Label htmlFor="recruiterEmails" className="text-sm font-medium">
                    Recruiter/HM Emails <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="recruiterEmails"
                    value={recruiterEmails}
                    onChange={(e) => setRecruiterEmails(e.target.value)}
                    placeholder="e.g., recruiter@company.com"
                    className="mt-1.5 bg-white"
                    disabled={loading}
                  />
                  <p className="text-xs text-slate-500 mt-1">Comma separated if multiple</p>
                </div>
              </div>

              {/* Row 2: Evergreen + Work Auth */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
                {/* Evergreen Switch */}
                <div className="flex flex-col space-y-3">
                  <Label htmlFor="evergreen" className="text-sm font-medium">
                    Evergreen Job? <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="evergreen"
                      checked={evergreenJob}
                      onCheckedChange={setEvergreenJob}
                    />
                    <Label htmlFor="evergreen" className="font-normal text-slate-700">
                      {evergreenJob ? 'Yes, this is an ongoing role' : 'No, specific opening'}
                    </Label>
                  </div>
                </div>

                {/* Resume Freshness */}
                <div className="flex flex-col space-y-3">
                  <Label htmlFor="resumeFreshness" className="text-sm font-medium">
                    Resume Freshness <span className="text-slate-400 font-normal">(Optional)</span>
                  </Label>
                  <select
                    id="resumeFreshness"
                    value={resumeFreshness}
                    onChange={(e) => setResumeFreshness(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Any / Not Specified</option>
                    <option value="1 month">1 month</option>
                    <option value="3 months">3 months</option>
                    <option value="6 months">6 months</option>
                    <option value="12 months">12 months</option>
                    <option value="24 months">24 months</option>
                  </select>
                </div>

                {/* Work Auth Checkboxes */}
                <div className="flex flex-col space-y-3">
                  <Label className="text-sm font-medium">
                    Work Authorization <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex flex-wrap gap-4">
                    {WORK_AUTH_OPTIONS.map(opt => (
                      <div key={opt} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`auth-${opt}`}
                          checked={workAuth.includes(opt)}
                          onChange={() => handleWorkAuthChange(opt)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                        />
                        <label htmlFor={`auth-${opt}`} className="text-sm text-slate-700 cursor-pointer select-none">
                          {opt}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </form>
          </CardContent>
        </Card>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-6">
            <p className="text-sm text-red-700 font-medium">Error: {error}</p>
          </div>
        )}

        {/* Job Details Preview */}
        {jobDetails && (
          <Card className="shadow-lg border-2 border-blue-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <CardHeader className="bg-blue-50">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl">{jobDetails.jobTitle}</CardTitle>
                  <CardDescription className="mt-2">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-blue-700">
                        <Info className="h-4 w-4" />
                        <span>Job ID: {jobDetails.jobDivaId}</span>
                        <span className="text-slate-400">|</span>
                        <span className="font-medium">{jobDetails.clientCompany || 'Unknown Client'}</span>
                        {jobDetails.location && (
                          <>
                            <span className="text-slate-400">|</span>
                            <span>{jobDetails.location}</span>
                          </>
                        )}
                        {jobDetails.onsiteFlexibility && (
                          <>
                            <span className="text-slate-400">|</span>
                            <span className="font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-sm text-xs border border-amber-200">
                              {jobDetails.onsiteFlexibility}
                            </span>
                          </>
                        )}
                      </div>
                      {/* Financials Row */}
                      <div className="flex items-center gap-4 text-sm text-slate-600 pl-6">
                        {(jobDetails.payRateMin || jobDetails.payRateMax) && (
                          <div className="flex gap-1">
                            <span className="font-semibold text-slate-700">Pay Rate:</span>
                            <span>
                              {jobDetails.payRateMin ? `$${jobDetails.payRateMin}` : ''}
                              {jobDetails.payRateMin && jobDetails.payRateMax ? ' - ' : ''}
                              {jobDetails.payRateMax ? `$${jobDetails.payRateMax}` : ''}
                              {(!jobDetails.payRateMin && jobDetails.payRateMax) ? `Up to $${jobDetails.payRateMax}` : ''}
                            </span>
                          </div>
                        )}
                        {(jobDetails.billRateMin || jobDetails.billRateMax) && (
                          <div className="flex gap-1">
                            <span className="font-semibold text-slate-700">Bill Rate:</span>
                            <span>
                              {jobDetails.billRateMin ? `$${jobDetails.billRateMin}` : ''}
                              {jobDetails.billRateMin && jobDetails.billRateMax ? ' - ' : ''}
                              {jobDetails.billRateMax ? `$${jobDetails.billRateMax}` : ''}
                              {(!jobDetails.billRateMin && jobDetails.billRateMax) ? `Up to $${jobDetails.billRateMax}` : ''}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardDescription>
                </div>
                <Button
                  onClick={handleProceed}
                  className="bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg transition-all"
                >
                  Proceed to Remarks
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {/* Description */}
              <div className="mb-4">
                <h3 className="font-semibold text-sm text-slate-700 mb-2">Job Description</h3>
                <div className="bg-slate-50 rounded-md p-3 max-h-48 overflow-y-auto">
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">
                    {jobDetails.description || 'No description available'}
                  </p>
                </div>
              </div>



              {/* Editable Skills Preview */}
              <div className="mb-4">
                <h3 className="font-semibold text-sm text-slate-700 mb-2">Required Skills (Editable)</h3>
                <div className="space-y-2">
                  {jobDetails.skills?.map((skill, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <Input
                        value={skill.name}
                        onChange={(e) => {
                          const newSkills = [...(jobDetails.skills || [])];
                          newSkills[idx] = { ...newSkills[idx], name: e.target.value };
                          setJobDetails({ ...jobDetails, skills: newSkills });
                        }}
                        className="h-8 text-sm flex-1"
                        placeholder="Skill Name"
                      />
                      <div className="flex items-center gap-1 w-24">
                        <Input
                          type="number"
                          value={skill.yearsExperience || ''}
                          onChange={(e) => {
                            const newSkills = [...(jobDetails.skills || [])];
                            newSkills[idx] = { ...newSkills[idx], yearsExperience: e.target.value ? Number(e.target.value) : undefined };
                            setJobDetails({ ...jobDetails, skills: newSkills });
                          }}
                          placeholder="Yrs"
                          className="h-8 text-sm px-2"
                        />
                        <span className="text-xs text-slate-500">yrs</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:bg-red-50 hover:text-red-700 shrink-0"
                        onClick={() => {
                          const newSkills = (jobDetails.skills || []).filter((_, i) => i !== idx);
                          setJobDetails({ ...jobDetails, skills: newSkills });
                        }}
                        title="Remove Skill"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newSkills = [...(jobDetails.skills || []), { id: crypto.randomUUID(), name: '', matchType: 'Explicit' } as any];
                      setJobDetails({ ...jobDetails, skills: newSkills });
                    }}
                    className="w-full mt-2 border-dashed text-slate-600 hover:text-blue-600 hover:border-blue-400"
                  >
                    + Add Another Skill
                  </Button>
                </div>
              </div>

              {/* Editable Education Preview */}
              <div className="mb-4">
                <h3 className="font-semibold text-sm text-slate-700 mb-2">Education Requirements (Editable)</h3>
                <Input
                  value={jobDetails.education || ''}
                  onChange={(e) => setJobDetails({ ...jobDetails, education: e.target.value })}
                  placeholder="e.g. Bachelor's Degree"
                  className="text-sm"
                />
              </div>

              <div className="mt-6 pt-4 border-t">
                <p className="text-xs text-slate-500 text-center">
                  Review the details above, then click "Proceed to Remarks" to continue
                </p>
              </div>
            </CardContent>
          </Card >
        )
        }
      </div >
    </div >
  )
}
