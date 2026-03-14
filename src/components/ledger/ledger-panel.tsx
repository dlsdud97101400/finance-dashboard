'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ChevronLeft, ChevronRight, Plus, List, CalendarDays, RefreshCw } from 'lucide-react'
import {
  getMonthlyExpenses,
  ensureDefaultCategories,
  getRecurringExpenses,
  applyRecurringExpenses,
  calcMonthlySummary,
  type Expense,
  type BudgetCategory,
  type RecurringExpense,
} from '@/lib/ledger-queries'
import { ListView } from './list-view'
import { CalendarView } from './calendar-view'
import { ExpenseForm } from './expense-form'
import { RecurringManager } from './recurring-manager'

type ViewMode = 'list' | 'calendar'

export function LedgerPanel({ userId }: { userId: string }) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [view, setView] = useState<ViewMode>('list')
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [categories, setCategories] = useState<BudgetCategory[]>([])
  const [recurring, setRecurring] = useState<RecurringExpense[]>([])
  const [loading, setLoading] = useState(true)
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [showRecurring, setShowRecurring] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string | undefined>()
  const [applying, setApplying] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const cats = await ensureDefaultCategories(userId)
      setCategories(cats)
      const [exps, recs] = await Promise.all([
        getMonthlyExpenses(userId, year, month),
        getRecurringExpenses(userId),
      ])
      setExpenses(exps)
      setRecurring(recs)
    } catch (err) {
      console.error('데이터 로드 실패:', err)
    } finally {
      setLoading(false)
    }
  }, [userId, year, month])

  useEffect(() => {
    loadData()
  }, [loadData])

  const prevMonth = () => {
    if (month === 1) { setYear(y => y - 1); setMonth(12) }
    else setMonth(m => m - 1)
  }

  const nextMonth = () => {
    if (month === 12) { setYear(y => y + 1); setMonth(1) }
    else setMonth(m => m + 1)
  }

  const handleApplyRecurring = async () => {
    setApplying(true)
    try {
      const applied = await applyRecurringExpenses(userId, year, month)
      if (applied.length === 0) {
        alert('이미 이번 달 고정지출이 반영되었습니다.')
      } else {
        alert(`${applied.length}건의 고정지출이 반영되었습니다.`)
      }
      await loadData()
    } catch (err) {
      console.error('고정지출 반영 실패:', err)
    } finally {
      setApplying(false)
    }
  }

  const handleDateClick = (date: string) => {
    setSelectedDate(date)
    setShowExpenseForm(true)
  }

  const summary = calcMonthlySummary(expenses, categories)

  if (loading) {
    return <div className="py-8 text-center text-muted-foreground">로딩 중...</div>
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon-sm" onClick={prevMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-lg font-bold">{year}년 {month}월</h2>
        <Button variant="ghost" size="icon-sm" onClick={nextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="px-3 py-4">
            <div className="text-xs text-muted-foreground">총 지출</div>
            <div className="mt-1 text-xl font-bold text-orange-600">
              {summary.totalSpent.toLocaleString()}<span className="text-sm font-normal">원</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-3 py-4">
            <div className="text-xs text-muted-foreground">고정 지출</div>
            <div className="mt-1 text-xl font-bold text-blue-600">
              {summary.fixedSpent.toLocaleString()}<span className="text-sm font-normal">원</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-3 py-4">
            <div className="text-xs text-muted-foreground">변동 지출</div>
            <div className="mt-1 text-xl font-bold">
              {summary.variableSpent.toLocaleString()}<span className="text-sm font-normal">원</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          <Button
            variant={view === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('list')}
          >
            <List className="mr-1 h-4 w-4" />
            리스트
          </Button>
          <Button
            variant={view === 'calendar' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('calendar')}
          >
            <CalendarDays className="mr-1 h-4 w-4" />
            달력
          </Button>
        </div>
        <div className="flex gap-1">
          {recurring.length > 0 && (
            <Button variant="outline" size="sm" onClick={handleApplyRecurring} disabled={applying}>
              <RefreshCw className={`mr-1 h-4 w-4 ${applying ? 'animate-spin' : ''}`} />
              고정지출 반영
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setShowRecurring(true)}>
            고정지출 관리
          </Button>
          <Button size="sm" onClick={() => { setSelectedDate(undefined); setShowExpenseForm(true) }}>
            <Plus className="mr-1 h-4 w-4" />
            지출 추가
          </Button>
        </div>
      </div>

      {/* View */}
      {view === 'list' ? (
        <ListView expenses={expenses} categories={categories} onDataChanged={loadData} />
      ) : (
        <CalendarView
          year={year}
          month={month}
          expenses={expenses}
          categories={categories}
          onDateClick={handleDateClick}
        />
      )}

      {/* Expense form sheet */}
      <ExpenseForm
        open={showExpenseForm}
        onOpenChange={setShowExpenseForm}
        userId={userId}
        categories={categories}
        defaultDate={selectedDate}
        onAdded={loadData}
      />

      {/* Recurring manager sheet */}
      <RecurringManager
        open={showRecurring}
        onOpenChange={setShowRecurring}
        userId={userId}
        categories={categories}
        recurring={recurring}
        onChanged={loadData}
      />
    </div>
  )
}
