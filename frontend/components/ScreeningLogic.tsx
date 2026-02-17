import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import type { Question, Filter } from '@/types'

interface ScreeningLogicProps {
    questions: Question[]
    filters: Filter[]
    onUpdate: (questions: Question[], filters: Filter[]) => void
}

export default function ScreeningLogic({
    questions,
    filters,
    onUpdate
}: ScreeningLogicProps) {

    const handleChange = (index: number, type: 'question' | 'filter', value: string) => {
        const newQuestions = [...questions]
        const newFilters = [...filters]

        if (type === 'question') {
            newQuestions[index] = { ...newQuestions[index], text: value }
        } else {
            newFilters[index] = { ...newFilters[index], text: value }
        }

        onUpdate(newQuestions, newFilters)
    }

    const handleDelete = (index: number) => {
        const newQuestions = questions.filter((_, i) => i !== index)
        const newFilters = filters.filter((_, i) => i !== index)
        onUpdate(newQuestions, newFilters)
    }

    const handleAdd = () => {
        const newId = crypto.randomUUID()
        const newQuestions = [...questions, { id: newId, text: '' }]
        const newFilters = [...filters, { id: crypto.randomUUID(), text: '', linkedQuestionId: newId }]
        onUpdate(newQuestions, newFilters)
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">Screening Logic</h2>
                    <p className="text-sm text-slate-500">Define the questions to ask and the criteria for acceptable answers.</p>
                </div>
                <Button onClick={handleAdd} size="sm" variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Logic Pair
                </Button>
            </div>

            <div className="space-y-4">
                {questions.map((q, idx) => {
                    const f = filters[idx] || { text: '' } // Safety fallback
                    return (
                        <div key={q.id} className="grid grid-cols-1 md:grid-cols-[24px_1fr_1fr_32px] gap-3 items-start p-3 bg-slate-50 rounded-md border border-slate-100 group hover:border-blue-200 transition-colors">

                            {/* Index */}
                            <div className="pt-2.5 text-xs font-mono text-slate-400 font-medium">
                                {idx + 1}.
                            </div>

                            {/* Question */}
                            <div>
                                <label className="text-xs font-medium text-slate-600 mb-1 block">Question to Candidate</label>
                                <Input
                                    value={q.text}
                                    onChange={(e) => handleChange(idx, 'question', e.target.value)}
                                    placeholder="e.g., Are you open to working onsite?"
                                    className="bg-white"
                                />
                            </div>

                            {/* Filter */}
                            <div>
                                <label className="text-xs font-medium text-slate-600 mb-1 block">Pass/Fail Criteria (Filter)</label>
                                <Input
                                    value={f.text}
                                    onChange={(e) => handleChange(idx, 'filter', e.target.value)}
                                    placeholder="e.g., Must be willing to work onsite"
                                    className="bg-white border-dashed border-slate-300"
                                />
                            </div>

                            {/* Delete */}
                            <div className="pt-6">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleDelete(idx)}
                                    className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-50"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )
                })}

                {questions.length === 0 && (
                    <div className="text-center py-8 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
                        <p className="text-sm text-slate-500">No screening logic defined.</p>
                        <Button variant="link" onClick={handleAdd} className="mt-2 text-blue-600">
                            Add your first question/filter pair
                        </Button>
                    </div>
                )}
            </div>
        </div>
    )
}
