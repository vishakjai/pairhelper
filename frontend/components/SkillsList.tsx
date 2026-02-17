'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChevronUp, ChevronDown, Trash2, Plus, X } from 'lucide-react'
import type { Skill } from '@/types'

interface SkillsListProps {
    skills: Skill[]
    education: string
    customerCriteria: string
    domainExperience: string[]
    recentJobExperience: string[]
    onSkillsChange: (skills: Skill[]) => void
    onEducationChange: (education: string) => void
    onCustomerCriteriaChange: (criteria: string) => void
    onDomainExperienceChange: (items: string[]) => void
    onRecentJobExperienceChange: (items: string[]) => void
    useCustomerFilter?: boolean
    onUseCustomerFilterChange?: (use: boolean) => void
}

export default function SkillsList({
    skills,
    education,
    customerCriteria,
    domainExperience,
    recentJobExperience,
    onSkillsChange,
    onEducationChange,
    onCustomerCriteriaChange,
    onDomainExperienceChange,
    onRecentJobExperienceChange,
    useCustomerFilter = true,
    onUseCustomerFilterChange
}: SkillsListProps) {

    // --- Skills Logic ---
    const addSkill = () => {
        const newSkill: Skill = {
            id: crypto.randomUUID(),
            name: '',
            matchType: 'Explicit',
            yearsExperience: 1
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

    // --- Generic String List Logic ---
    const [newItemText, setNewItemText] = useState<{ [key: string]: string }>({})

    const addStringItem = (list: string[], setList: (l: string[]) => void, key: string) => {
        const val = newItemText[key]?.trim()
        if (val) {
            setList([...list, val])
            setNewItemText({ ...newItemText, [key]: '' })
        }
    }

    const removeStringItem = (index: number, list: string[], setList: (l: string[]) => void) => {
        setList(list.filter((_, i) => i !== index))
    }

    const updateStringItem = (index: number, val: string, list: string[], setList: (l: string[]) => void) => {
        const newList = [...list]
        newList[index] = val
        setList(newList)
    }

    return (
        <Card className="h-full border-l-4 border-l-blue-500 shadow-none">
            <CardHeader className="bg-slate-50 border-b">
                <CardTitle className="text-lg">Requirement and Matching Criteria</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8 pt-6">

                {/* 1. Skills List (Compact) */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <Label className="text-base font-semibold text-slate-800">Required Skills</Label>
                        <Button variant="outline" size="sm" onClick={addSkill}>
                            <Plus className="h-3 w-3 mr-1" /> Add Skill
                        </Button>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-2 space-y-2 border">
                        {skills.length === 0 && <p className="text-sm text-slate-400 text-center py-2">No skills added.</p>}

                        {skills.map((skill, index) => (
                            <div key={skill.id} className="flex items-center gap-2 bg-white p-2 rounded border shadow-sm group">
                                {/* Match Type Indicator Color */}
                                <div className={`w-1 h-8 rounded-full ${skill.matchType === 'Explicit' ? 'bg-blue-500' : 'bg-amber-400'}`} />

                                {/* Skill Name */}
                                <Input
                                    value={skill.name}
                                    onChange={(e) => updateSkill(skill.id, { name: e.target.value })}
                                    placeholder="Skill Name"
                                    className="flex-grow h-8 text-sm"
                                />

                                {/* Match Type */}
                                <select
                                    value={skill.matchType}
                                    onChange={(e) => updateSkill(skill.id, { matchType: e.target.value as any })}
                                    className="h-8 border rounded px-2 text-xs bg-slate-50 w-28"
                                >
                                    <option value="Explicit">Explicit</option>
                                    <option value="Similar">Similar</option>
                                </select>

                                {/* Years */}
                                <div className="flex items-center gap-1 w-24">
                                    <Input
                                        type="number"
                                        min="0"
                                        value={skill.yearsExperience || ''}
                                        onChange={(e) => updateSkill(skill.id, { yearsExperience: e.target.value ? parseInt(e.target.value) : undefined })}
                                        placeholder="Min Yrs"
                                        className="h-8 text-xs px-2"
                                    />
                                    <span className="text-xs text-slate-400">yrs</span>
                                </div>

                                {/* Controls */}
                                <div className="flex gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
                                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => moveSkill(index, 'up')} disabled={index === 0}>
                                        <ChevronUp className="h-3 w-3" />
                                    </Button>
                                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => moveSkill(index, 'down')} disabled={index === skills.length - 1}>
                                        <ChevronDown className="h-3 w-3" />
                                    </Button>
                                    <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-red-50 text-red-500" onClick={() => removeSkill(skill.id)}>
                                        <Trash2 className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2. Domain Experience */}
                <div>
                    <Label className="text-base font-semibold text-slate-800">Domain Experience</Label>
                    <p className="text-xs text-slate-500 mb-2">Broad industry knowledge (e.g. Healthcare, Finance)</p>
                    <div className="space-y-2">
                        {domainExperience.map((item, idx) => (
                            <div key={idx} className="flex gap-2">
                                <Input
                                    value={item}
                                    onChange={(e) => updateStringItem(idx, e.target.value, domainExperience, onDomainExperienceChange)}
                                    className="h-9"
                                />
                                <Button size="icon" variant="ghost" onClick={() => removeStringItem(idx, domainExperience, onDomainExperienceChange)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                        <div className="flex gap-2">
                            <Input
                                placeholder="Add domain (e.g. Banking)"
                                value={newItemText['domain'] || ''}
                                onChange={(e) => setNewItemText({ ...newItemText, domain: e.target.value })}
                                onKeyDown={(e) => e.key === 'Enter' && addStringItem(domainExperience, onDomainExperienceChange, 'domain')}
                                className="h-9"
                            />
                            <Button size="sm" variant="secondary" onClick={() => addStringItem(domainExperience, onDomainExperienceChange, 'domain')}>Add</Button>
                        </div>
                    </div>
                </div>

                {/* 3. Recent Job Experience */}
                <div>
                    <Label className="text-base font-semibold text-slate-800">Recent Job Experience</Label>
                    <p className="text-xs text-slate-500 mb-2">Specific recent role requirements</p>
                    <div className="space-y-2">
                        {recentJobExperience.map((item, idx) => (
                            <div key={idx} className="flex gap-2">
                                <Input
                                    value={item}
                                    onChange={(e) => updateStringItem(idx, e.target.value, recentJobExperience, onRecentJobExperienceChange)}
                                    className="h-9"
                                />
                                <Button size="icon" variant="ghost" onClick={() => removeStringItem(idx, recentJobExperience, onRecentJobExperienceChange)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                        <div className="flex gap-2">
                            <Input
                                placeholder="Add criteria (e.g. 5+ years recent Java)"
                                value={newItemText['recent'] || ''}
                                onChange={(e) => setNewItemText({ ...newItemText, recent: e.target.value })}
                                onKeyDown={(e) => e.key === 'Enter' && addStringItem(recentJobExperience, onRecentJobExperienceChange, 'recent')}
                                className="h-9"
                            />
                            <Button size="sm" variant="secondary" onClick={() => addStringItem(recentJobExperience, onRecentJobExperienceChange, 'recent')}>Add</Button>
                        </div>
                    </div>
                </div>

                {/* 4. Education */}
                <div>
                    <Label htmlFor="education" className="text-base font-semibold text-slate-800">Education Level</Label>
                    <Input
                        id="education"
                        value={education}
                        onChange={(e) => onEducationChange(e.target.value)}
                        placeholder="e.g., BS in Computer Science required"
                        className="mt-1.5"
                    />
                </div>

                {/* 5. Customer Criteria (Editable with Toggle) */}
                <div className="pt-4 border-t">
                    <div className="flex items-center justify-between mb-2">
                        <Label htmlFor="customerCriteria" className="text-base font-semibold text-slate-800">
                            Mandatory Customer Filter {useCustomerFilter && <span className="text-amber-600 text-xs ml-2">(Active)</span>}
                        </Label>
                        {onUseCustomerFilterChange && (
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-slate-600">Include in Output</span>
                                <Switch
                                    checked={useCustomerFilter}
                                    onCheckedChange={onUseCustomerFilterChange}
                                />
                            </div>
                        )}
                    </div>
                    <p className="text-xs text-slate-500 mb-2">Ensure this accurately reflects the exclusion policy.</p>
                    <Textarea
                        id="customerCriteria"
                        value={customerCriteria}
                        onChange={(e) => onCustomerCriteriaChange(e.target.value)}
                        className={`font-medium ${useCustomerFilter ? 'bg-amber-50/50 border-amber-200 focus:border-amber-400 focus:ring-amber-200' : 'bg-slate-50 border-slate-200 opacity-60'}`}
                        rows={2}
                        disabled={!useCustomerFilter}
                    />
                </div>

            </CardContent>
        </Card>
    )
}
