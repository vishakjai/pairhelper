'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Item {
    id: string;
    text: string;
}

interface EditableCriteriaListProps {
    title: string;
    items: Item[];
    onUpdate: (items: Item[]) => void;
    addButtonText?: string;
    className?: string;
    placeholder?: string;
}

export default function EditableCriteriaList({
    title,
    items,
    onUpdate,
    addButtonText = "Add Item",
    className,
    placeholder = "Enter criteria..."
}: EditableCriteriaListProps) {
    const handleChange = (id: string, value: string) => {
        const newItems = items.map(item =>
            item.id === id ? { ...item, text: value } : item
        )
        onUpdate(newItems)
    }

    const handleDelete = (id: string) => {
        onUpdate(items.filter(item => item.id !== id))
    }

    const handleAdd = () => {
        onUpdate([...items, { id: crypto.randomUUID(), text: '' }])
    }

    return (
        <div className={cn("space-y-4", className)}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight">{title}</h3>
                <Button
                    onClick={handleAdd}
                    size="sm"
                    variant="ghost"
                    className="h-8 text-[11px] font-bold text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-all uppercase"
                >
                    <Plus className="h-3 w-3 mr-1" />
                    {addButtonText}
                </Button>
            </div>

            <div className="space-y-2">
                {items.map((item, idx) => (
                    <div key={item.id} className="flex gap-2 group animate-in fade-in slide-in-from-left-1 duration-200">
                        <div className="flex items-center justify-center pt-1.5 w-6 h-9">
                            <span className="text-[10px] font-bold text-slate-400 font-mono italic">{idx + 1}.</span>
                        </div>
                        <Input
                            value={item.text}
                            onChange={(e) => handleChange(item.id, e.target.value)}
                            placeholder={placeholder}
                            className="flex-1 text-[13px] bg-slate-50/50 border-slate-200 focus:bg-white focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 transition-all"
                        />
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(item.id)}
                            className="h-9 w-9 text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ))}

                {items.length === 0 && (
                    <div className="text-center py-6 bg-slate-50/50 rounded-lg border-2 border-dashed border-slate-200/60">
                        <p className="text-[11px] text-slate-400 font-medium italic">Empty Section</p>
                    </div>
                )}
            </div>
        </div>
    )
}
