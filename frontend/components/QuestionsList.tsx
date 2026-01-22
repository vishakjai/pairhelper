'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChevronUp, ChevronDown, Trash2, Plus } from 'lucide-react'
import type { Question } from '@/types'

interface QuestionsListProps {
    questions: Question[]
    onQuestionsChange: (questions: Question[]) => void
}

export default function QuestionsList({ questions, onQuestionsChange }: QuestionsListProps) {
    const addQuestion = () => {
        const newQuestion: Question = {
            id: crypto.randomUUID(),
            text: ''
        }
        onQuestionsChange([...questions, newQuestion])
    }

    const removeQuestion = (id: string) => {
        onQuestionsChange(questions.filter(q => q.id !== id))
    }

    const updateQuestion = (id: string, text: string) => {
        onQuestionsChange(questions.map(q => q.id === id ? { ...q, text } : q))
    }

    const moveQuestion = (index: number, direction: 'up' | 'down') => {
        const newQuestions = [...questions]
        if (direction === 'up' && index > 0) {
            [newQuestions[index - 1], newQuestions[index]] = [newQuestions[index], newQuestions[index - 1]]
        } else if (direction === 'down' && index < questions.length - 1) {
            [newQuestions[index], newQuestions[index + 1]] = [newQuestions[index + 1], newQuestions[index]]
        }
        onQuestionsChange(newQuestions)
    }

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="text-lg">Section B: Pre-Screen Questions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <Label className="text-sm font-semibold">Questions to Ask Candidates</Label>

                {questions.map((question, index) => (
                    <div key={question.id} className="flex items-start gap-2 bg-slate-50 p-3 rounded-lg">
                        <div className="flex-1">
                            <div className="text-xs text-slate-500 mb-1">Q{index + 1}</div>
                            <Input
                                value={question.text}
                                onChange={(e) => updateQuestion(question.id, e.target.value)}
                                placeholder="Enter screening question..."
                                className="bg-white"
                            />
                        </div>
                        <div className="flex gap-1 pt-6">
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                onClick={() => moveQuestion(index, 'up')}
                                disabled={index === 0}
                            >
                                <ChevronUp className="h-4 w-4" />
                            </Button>
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                onClick={() => moveQuestion(index, 'down')}
                                disabled={index === questions.length - 1}
                            >
                                <ChevronDown className="h-4 w-4" />
                            </Button>
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                onClick={() => removeQuestion(question.id)}
                            >
                                <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                        </div>
                    </div>
                ))}

                <Button
                    type="button"
                    variant="outline"
                    onClick={addQuestion}
                    className="w-full"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Question
                </Button>
            </CardContent>
        </Card>
    )
}
