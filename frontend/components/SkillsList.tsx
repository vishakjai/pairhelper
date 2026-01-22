'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChevronUp, ChevronDown, Trash2, Plus } from 'lucide-react'
import type { Skill } from '@/types'

interface SkillsListProps {
    skills: Skill[]
    education: string
    customerName: string
    onSkillsChange: (skills: Skill[]) => void
    onEducationChange: (education: string) => void
    onCustomerNameChange: (name: string) => void
}

export default function SkillsList({
    skills,
    education,
    customerName,
    onSkillsChange,
    onEducationChange,
    onCustomerNameChange
}: SkillsListProps) {
    const addSkill = () => {
        const newSkill: Skill = {
            id: crypto.randomUUID(),
            name: '',
            matchType: 'Explicit',
            yearsExperience: undefined
        }
        onSkillsChange([...skills, newSkill])
    }

    const removeSkill = (id: string) => {
        onSkillsChange(skills.filter(s => s.id !== id))
    }

    const updateSkill = (id: string, updates: Partial<Skill>) => {
        onSkillsChange(skills.map(s => s.id === id ? { ...s, ...updates } : s))
    }

    const moveSkill = (index: number, direction: 'up' | 'down') => {
        const newSkills = [...skills]
        if (direction === 'up' && index > 0) {
            [newSkills[index - 1], newSkills[index]] = [newSkills[index], newSkills[index - 1]]
        } else if (direction === 'down' && index < skills.length - 1) {
            [newSkills[index], newSkills[index + 1]] = [newSkills[index + 1], newSkills[index]]
        }
        onSkillsChange(newSkills)
    }

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="text-lg">Section A: Resume Match (Hard Filters)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Skills List */}
                <div className="space-y-3">
                    <Label className="text-sm font-semibold">Required Skills</Label>
                    {skills.map((skill, index) => (
                        <div key={skill.id} className="border rounded-lg p-3 space-y-2 bg-slate-50">
                            <div className="flex items-center gap-2">
                                <Input
                                    value={skill.name}
                                    onChange={(e) => updateSkill(skill.id, { name: e.target.value })}
                                    placeholder="Skill name (e.g., Java, AWS)"
                                    className="flex-1"
                                />
                                <div className="flex gap-1">
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => moveSkill(index, 'up')}
                                        disabled={index === 0}
                                    >
                                        <ChevronUp className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => moveSkill(index, 'down')}
                                        disabled={index === skills.length - 1}
                                    >
                                        <ChevronDown className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => removeSkill(skill.id)}
                                    >
                                        <Trash2 className="h-4 w-4 text-red-500" />
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <Label className="text-xs text-slate-600">Match Type</Label>
                                    <select
                                        value={skill.matchType}
                                        onChange={(e) => updateSkill(skill.id, { matchType: e.target.value as any })}
                                        className="w-full mt-1 px-3 py-2 border rounded-md text-sm"
                                    >
                                        <option value="Explicit">Explicit Match</option>
                                        <option value="Similar">Similar Match</option>
                                    </select>
                                </div>
                                <div>
                                    <Label className="text-xs text-slate-600">Years Experience</Label>
                                    <Input
                                        type="number"
                                        min="0"
                                        value={skill.yearsExperience || ''}
                                        onChange={(e) => updateSkill(skill.id, {
                                            yearsExperience: e.target.value ? parseInt(e.target.value) : undefined
                                        })}
                                        placeholder="Optional"
                                        className="mt-1"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}

                    <Button
                        type="button"
                        variant="outline"
                        onClick={addSkill}
                        className="w-full"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Skill
                    </Button>
                </div>

                {/* Education */}
                <div>
                    <Label htmlFor="education" className="text-sm font-semibold">Education Level</Label>
                    <Input
                        id="education"
                        value={education}
                        onChange={(e) => onEducationChange(e.target.value)}
                        placeholder="e.g., BS in Computer Science required"
                        className="mt-1.5"
                    />
                </div>

                {/* Customer Name */}
                <div>
                    <Label htmlFor="customerName" className="text-sm font-semibold">Customer Name</Label>
                    <Input
                        id="customerName"
                        value={customerName}
                        onChange={(e) => onCustomerNameChange(e.target.value)}
                        placeholder="Company name for exclusion filter"
                        className="mt-1.5"
                    />
                </div>

                {/* Locked Mandatory Filter Display */}
                <div className="border-2 border-amber-200 bg-amber-50 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                        <div className="mt-0.5">🔒</div>
                        <div className="flex-1">
                            <p className="text-sm font-medium text-amber-900">Mandatory Filter (Locked)</p>
                            <p className="text-sm text-amber-700 mt-1">
                                Candidate must NOT be employed with or contracting for {customerName || '[Customer Name]'}
                            </p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
