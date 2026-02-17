import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { RemarksFormData } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateClipboardText(data: RemarksFormData, useCustomerFilter: boolean = true): string {
  const lines: string[] = []

  // Header Section
  lines.push("Workflow: Resume Shortlist -> Screening")

  // Recruiter Emails (JSON format)
  if (data.ingestData.recruiterEmails) {
    const emails = data.ingestData.recruiterEmails.split(',').map(e => e.trim()).filter(Boolean)
    lines.push(`Recruiter Emails: ${JSON.stringify(emails)}`)
  }

  lines.push("")
  lines.push("I have pre-filled agent search query")
  lines.push("")

  // Last Updated Resume (Optional)
  if (data.ingestData.resumeFreshness) {
    lines.push(`Last Updated resume: ${data.ingestData.resumeFreshness}`)
    lines.push("")
  }

  // Evergreen Job (Only if checked)
  if (data.ingestData.evergreenJob) {
    lines.push("Evergreen Job: Yes")
    lines.push("")
  }

  // Primary Skills
  const primarySkills = data.skills.map(s => `[${s.name}]`).join(", ")
  lines.push(`Primary Skills: ${primarySkills}`)
  lines.push("")

  // 1. Resume shortlist – hard filters
  lines.push("Resume shortlist – hard filters:")
  data.resumeFilters.forEach((filter, idx) => {
    lines.push(`  ${idx + 1}. ${filter.text}`)
  })
  lines.push("")

  // Mode 1 Screening Label
  lines.push("Mode 1 Screening")
  lines.push("")

  // 2. Screening Questions
  lines.push("Screening Questions:")
  data.questions.forEach((q, idx) => {
    lines.push(`  ${idx + 1}. ${q.text}`)
  })
  lines.push("")

  // 3. Screening – Hard Filters
  lines.push("Screening – Hard Filters:")
  data.screeningFilters.forEach((filter, idx) => {
    lines.push(`  ${idx + 1}. ${filter.text}`)
  })

  return lines.join("\n")
}
