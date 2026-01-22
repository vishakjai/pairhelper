import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { RemarksFormData } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateClipboardText(data: RemarksFormData): string {
  const lines: string[] = []

  // Header
  lines.push("Workflow: Resume Shortlist -> Screening")
  if (data.ingestData.recruiterEmails) {
    lines.push(`Recruiter/HM Emails: ${data.ingestData.recruiterEmails}`)
  }
  lines.push("")

  // Primary Skills
  const primarySkills = data.skills.map(s => s.name).join(", ")
  lines.push(`Primary Skills: ${primarySkills}`)
  lines.push("")

  // Resume shortlist – hard filters
  lines.push("Resume shortlist – hard filters:")
  data.skills.forEach(skill => {
    const years = skill.yearsExperience ? ` (${skill.yearsExperience}+ years)` : ""
    const matchType = skill.matchType === 'Explicit' ? 'Explicit Match' : 'Similar Match'
    lines.push(`  - ${skill.name}${years} [${matchType}]`)
  })

  if (data.education) {
    lines.push(`  - Education: ${data.education}`)
  }

  // Mandatory filter
  if (data.customerName) {
    lines.push(`  - Candidate must NOT be employed with or contracting for ${data.customerName}`)
  }
  lines.push("")

  // Mode 1 Screening
  lines.push("Mode 1 Screening")
  lines.push("")

  // Screening Questions
  lines.push("Screening Questions:")
  data.questions.forEach((q, idx) => {
    lines.push(`  ${idx + 1}. ${q.text}`)
  })
  lines.push("")

  // Screening - Hard Filters
  lines.push("Screening – Hard Filters:")
  data.filters.forEach(filter => {
    lines.push(`  - ${filter.text}`)
  })

  return lines.join("\n")
}
