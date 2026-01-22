'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, ArrowRight, Info, ArrowDown, RefreshCw } from 'lucide-react'
import type { IngestFormData, RequirementSnapshot } from '@/types'

export default function IngestForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [jobDivaId, setJobDivaId] = useState('')
  const [recruiterEmails, setRecruiterEmails] = useState('')
  const [error, setError] = useState('')
  const [jobDetails, setJobDetails] = useState<RequirementSnapshot | null>(null)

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

      // Call API to fetch job from JobDiva
      const response = await fetch('/api/parse-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDivaId: jobDivaId.trim() })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to fetch job from JobDiva')
      }

      const snapshot: RequirementSnapshot = await response.json()
      setJobDetails(snapshot)
    } catch (error: any) {
      console.error('Error:', error)
      setError(error.message || 'Failed to fetch job. Please check the Job ID and try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleMerge = () => {
    if (!jobDetails || !jobDetails.postingDescription) return
    const separator = "\n\nPOTENTIAL MERGE HEADER\n" // Using a distinct separator to prevent accidental double merges if we were checking, but here we just append.
    // Actually, let's use the HTML header format the user likely expects or just distinct text.
    // The previous backend logic used HTML. Let's stick to a clean markdown-like or HTML header.
    const header = "\n\n<h2><b>Posting Description</b></h2>\n"

    setJobDetails({
      ...jobDetails,
      description: jobDetails.description + header + jobDetails.postingDescription
    })
  }

  const handleOverwrite = () => {
    if (!jobDetails || !jobDetails.postingDescription) return
    if (confirm("Are you sure you want to replace the Job Description with the Posting Description? This cannot be undone.")) {
      setJobDetails({
        ...jobDetails,
        description: jobDetails.postingDescription
      })
    }
  }

  const handleProceed = () => {
    if (!jobDetails) return

    const formData: IngestFormData = {
      jobDivaId: jobDivaId.trim(),
      recruiterEmails: recruiterEmails.trim()
    }

    // Store in sessionStorage and navigate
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
            <CardTitle>Fetch Job from JobDiva</CardTitle>
            <CardDescription>Enter the JobDiva Req Number to retrieve job details</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleFetch} className="space-y-6">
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
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8"
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Fetch'}
                  </Button>
                </div>
              </div>




            </form>
          </CardContent>
        </Card>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-6">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Job Details Preview */}
        {jobDetails && (
          <Card className="shadow-lg border-2 border-blue-200">
            <CardHeader className="bg-blue-50">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl">{jobDetails.jobTitle}</CardTitle>
                  <CardDescription className="mt-2">
                    <div className="flex items-center gap-2 text-blue-700">
                      <Info className="h-4 w-4" />
                      <span>Job ID: {jobDetails.jobDivaId}</span>
                    </div>
                  </CardDescription>
                </div>
                <Button
                  onClick={handleProceed}
                  className="bg-green-600 hover:bg-green-700 text-white"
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

              {/* Posting Description Merge UI - Always Visible */}
              <div className="mb-6 p-4 bg-amber-50/50 rounded-lg border border-amber-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm text-amber-900">Posting Description</h3>
                    {jobDetails.postingDescription ? (
                      <span className="text-xs text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">Available to Merge</span>
                    ) : (
                      <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">Empty</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleMerge}
                      disabled={!jobDetails.postingDescription}
                      className="bg-white hover:bg-amber-50 text-amber-900 border-amber-200 disabled:opacity-50"
                    >
                      <ArrowDown className="mr-2 h-4 w-4" />
                      Merge
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleOverwrite}
                      disabled={!jobDetails.postingDescription}
                      className="bg-white hover:bg-red-50 text-red-700 border-red-200 disabled:opacity-50"
                    >
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Overwrite
                    </Button>
                  </div>
                </div>
                <div className="bg-white rounded-md p-3 max-h-48 overflow-y-auto border border-amber-100 shadow-sm">
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">
                    {jobDetails.postingDescription || (
                      <span className="text-slate-400 italic">No posting description available from JobDiva.</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Skills */}
              {jobDetails.skills && jobDetails.skills.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-semibold text-sm text-slate-700 mb-2">
                    Required Skills ({jobDetails.skills.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {jobDetails.skills.map((skill, idx) => (
                      <div
                        key={idx}
                        className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                      >
                        {skill.name}
                        {skill.yearsExperience && ` (${skill.yearsExperience}y)`}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {jobDetails.education && (
                <div>
                  <h3 className="font-semibold text-sm text-slate-700 mb-2">Education</h3>
                  <p className="text-sm text-slate-600">{jobDetails.education}</p>
                </div>
              )}

              {/* Recruiter Emails Input */}
              <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <Label htmlFor="previewRecruiterEmails" className="text-sm font-medium text-slate-900">
                  Recruiter/HM Emails (Optional)
                </Label>
                <Input
                  id="previewRecruiterEmails"
                  value={recruiterEmails}
                  onChange={(e) => setRecruiterEmails(e.target.value)}
                  placeholder="e.g., recruiter@company.com, manager@company.com"
                  className="mt-2 bg-white"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Add email addresses here. They will be included in the final remarks.
                </p>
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
