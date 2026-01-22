'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trash2, Plus } from 'lucide-react'
import type { Filter, Question } from '@/types'

interface FiltersListProps {
    filters: Filter[]
    questions: Question[]
    onFiltersChange: (filters: Filter[]) => void
}

export default function FiltersList({ filters, questions, onFiltersChange }: FiltersListProps) {
    const addFilter = () => {
        // Link to the first question by default, or create unlinked if no questions
        const linkedQuestionId = questions.length > 0 ? questions[0].id : ''
        const newFilter: Filter = {
            id: crypto.randomUUID(),
            text: '',
            linkedQuestionId
        }
        onFiltersChange([...filters, newFilter])
    }

    const removeFilter = (id: string) => {
        onFiltersChange(filters.filter(f => f.id !== id))
    }

    const updateFilter = (id: string, updates: Partial<Filter>) => {
        onFiltersChange(filters.map(f => f.id === id ? { ...f, ...updates } : f))
    }

    const getQuestionText = (linkedId: string) => {
        const question = questions.find(q => q.id === linkedId)
        return question ? question.text : 'No linked question'
    }

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="text-lg">Section C: Pre-Screen Filters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <Label className="text-sm font-semibold">
                    Screening Logic (Maps to Questions)
                </Label>

                {filters.map((filter, index) => (
                    <div key={filter.id} className="border rounded-lg p-3 space-y-2 bg-slate-50">
                        <div className="flex items-start gap-2">
                            <div className="flex-1 space-y-2">
                                <div>
                                    <Label className="text-xs text-slate-600">Linked to Question</Label>
                                    <select
                                        value={filter.linkedQuestionId}
                                        onChange={(e) => updateFilter(filter.id, { linkedQuestionId: e.target.value })}
                                        className="w-full mt-1 px-3 py-2 border rounded-md text-sm bg-white"
                                    >
                                        {questions.length === 0 ? (
                                            <option value="">No questions available</option>
                                        ) : (
                                            questions.map((q, idx) => (
                                                <option key={q.id} value={q.id}>
                                                    Q{idx + 1}: {q.text || '(empty question)'}
                                                </option>
                                            ))
                                        )}
                                    </select>
                                </div>

                                <div>
                                    <Label className="text-xs text-slate-600">Filter Logic</Label>
                                    <Input
                                        value={filter.text}
                                        onChange={(e) => updateFilter(filter.id, { text: e.target.value })}
                                        placeholder="e.g., Must be willing to work onsite"
                                        className="bg-white"
                                    />
                                </div>
                            </div>

                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                onClick={() => removeFilter(filter.id)}
                                className="mt-6"
                            >
                                <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                        </div>
                    </div>
                ))}

                <Button
                    type="button"
                    variant="outline"
                    onClick={addFilter}
                    className="w-full"
                    disabled={questions.length === 0}
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Filter
                </Button>

                {questions.length === 0 && (
                    <p className="text-xs text-slate-500 text-center">
                        Add questions in Section B first to create filters
                    </p>
                )}
            </CardContent>
        </Card>
    )
}
