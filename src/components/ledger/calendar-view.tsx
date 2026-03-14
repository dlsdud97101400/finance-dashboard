'use client'

import { type Expense, type BudgetCategory } from '@/lib/ledger-queries'

interface CalendarViewProps {
  year: number
  month: number
  expenses: Expense[]
  categories: BudgetCategory[]
  onDateClick: (date: string) => void
}

export function CalendarView({ year, month, expenses, categories, onDateClick }: CalendarViewProps) {
  const catMap = new Map(categories.map(c => [c.id, c]))

  // Build expense map by date
  const expByDate = new Map<number, { total: number; cats: Set<string> }>()
  for (const e of expenses) {
    const day = parseInt(e.expense_date.split('-')[2])
    const entry = expByDate.get(day) || { total: 0, cats: new Set<string>() }
    entry.total += e.amount
    if (e.category_id) entry.cats.add(e.category_id)
    expByDate.set(day, entry)
  }

  // Calendar grid
  const firstDay = new Date(year, month - 1, 1).getDay() // 0=Sun
  const daysInMonth = new Date(year, month, 0).getDate()
  const weeks: (number | null)[][] = []
  let currentWeek: (number | null)[] = Array(firstDay).fill(null)

  for (let d = 1; d <= daysInMonth; d++) {
    currentWeek.push(d)
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(null)
    weeks.push(currentWeek)
  }

  const today = new Date()
  const isToday = (day: number) =>
    today.getFullYear() === year && today.getMonth() + 1 === month && today.getDate() === day

  const dayNames = ['일', '월', '화', '수', '목', '금', '토']

  return (
    <div className="flex flex-col gap-1">
      {/* Day headers */}
      <div className="grid grid-cols-7 text-center">
        {dayNames.map((name, i) => (
          <div
            key={name}
            className={`pb-2 text-xs font-medium ${
              i === 0 ? 'text-red-500' : i === 6 ? 'text-blue-500' : 'text-muted-foreground'
            }`}
          >
            {name}
          </div>
        ))}
      </div>

      {/* Weeks */}
      {weeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7">
          {week.map((day, di) => {
            if (day === null) {
              return <div key={di} className="h-20 border-t border-border/50" />
            }
            const entry = expByDate.get(day)
            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const dayOfWeek = new Date(year, month - 1, day).getDay()

            return (
              <button
                key={di}
                onClick={() => onDateClick(dateStr)}
                className="flex h-20 flex-col items-start border-t border-border/50 p-1 text-left transition-colors hover:bg-muted/50"
              >
                <span
                  className={`text-xs ${
                    isToday(day)
                      ? 'flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground'
                      : dayOfWeek === 0
                        ? 'text-red-500'
                        : dayOfWeek === 6
                          ? 'text-blue-500'
                          : ''
                  }`}
                >
                  {day}
                </span>
                {entry && (
                  <>
                    <span className="mt-auto text-[10px] font-semibold text-orange-600">
                      {entry.total >= 10000
                        ? `${Math.floor(entry.total / 10000)}만${entry.total % 10000 > 0 ? '+' : ''}`
                        : `${entry.total.toLocaleString()}`}
                    </span>
                    <div className="flex gap-0.5">
                      {[...entry.cats].slice(0, 3).map(catId => {
                        const cat = catMap.get(catId)
                        return cat ? (
                          <div
                            key={catId}
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          />
                        ) : null
                      })}
                    </div>
                  </>
                )}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
