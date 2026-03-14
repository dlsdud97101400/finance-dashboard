'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { deleteExpense, type Expense, type BudgetCategory } from '@/lib/ledger-queries'

interface ListViewProps {
  expenses: Expense[]
  categories: BudgetCategory[]
  onDataChanged: () => void
}

export function ListView({ expenses, categories, onDataChanged }: ListViewProps) {
  const [filterCatId, setFilterCatId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  const catMap = new Map(categories.map(c => [c.id, c]))

  const filtered = filterCatId
    ? expenses.filter(e => e.category_id === filterCatId)
    : expenses

  // Group by date
  const grouped = new Map<string, Expense[]>()
  for (const e of filtered) {
    const list = grouped.get(e.expense_date) || []
    list.push(e)
    grouped.set(e.expense_date, list)
  }
  const sortedDates = [...grouped.keys()].sort((a, b) => b.localeCompare(a))

  const handleDelete = async (id: string) => {
    setDeleting(id)
    try {
      await deleteExpense(id)
      onDataChanged()
    } catch (err) {
      console.error('삭제 실패:', err)
    } finally {
      setDeleting(null)
    }
  }

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00')
    const dayNames = ['일', '월', '화', '수', '목', '금', '토']
    return `${d.getMonth() + 1}월 ${d.getDate()}일 (${dayNames[d.getDay()]})`
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Category filter chips */}
      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => setFilterCatId(null)}
          className={`rounded-full border px-3 py-1 text-xs transition-colors ${
            filterCatId === null
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border hover:bg-muted'
          }`}
        >
          전체
        </button>
        {categories.map(c => (
          <button
            key={c.id}
            onClick={() => setFilterCatId(filterCatId === c.id ? null : c.id)}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              filterCatId === c.id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border hover:bg-muted'
            }`}
          >
            <span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
            {c.name}
          </button>
        ))}
      </div>

      {/* Expense list grouped by date */}
      {sortedDates.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          이번 달 지출 내역이 없습니다.
        </p>
      ) : (
        sortedDates.map(date => {
          const items = grouped.get(date)!
          const dayTotal = items.reduce((sum, e) => sum + e.amount, 0)
          return (
            <div key={date}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">{formatDate(date)}</span>
                <span className="text-sm font-semibold">{dayTotal.toLocaleString()}원</span>
              </div>
              <div className="flex flex-col gap-1">
                {items.map(exp => {
                  const cat = exp.category_id ? catMap.get(exp.category_id) : null
                  return (
                    <div
                      key={exp.id}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div className="flex items-center gap-3">
                        {cat && (
                          <div
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          />
                        )}
                        <div>
                          <div className="text-sm font-medium">
                            {exp.description || cat?.name || '지출'}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {cat && (
                              <Badge variant="secondary" className="text-[10px]">
                                {cat.name}
                              </Badge>
                            )}
                            {exp.payment_method && (
                              <span className="text-[10px] text-muted-foreground">{exp.payment_method}</span>
                            )}
                            {exp.expense_type === 'fixed_generated' && (
                              <Badge variant="outline" className="text-[10px]">고정</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{exp.amount.toLocaleString()}원</span>
                        <button
                          onClick={() => handleDelete(exp.id)}
                          disabled={deleting === exp.id}
                          className="text-muted-foreground hover:text-destructive disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
