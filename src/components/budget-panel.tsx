'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Trash2 } from 'lucide-react'

interface BudgetCategory {
  id: string
  name: string
  budget_limit: number
  color: string
}

interface Expense {
  id: string
  category_id: string
  amount: number
  description: string
  expense_date: string
}

export function BudgetPanel({ userId }: { userId: string }) {
  const [categories, setCategories] = useState<BudgetCategory[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [showAddExpense, setShowAddExpense] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newCatLimit, setNewCatLimit] = useState('')
  const [newExpAmount, setNewExpAmount] = useState('')
  const [newExpDesc, setNewExpDesc] = useState('')
  const [newExpCatId, setNewExpCatId] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [userId])

  const loadData = async () => {
    const [catRes, expRes] = await Promise.all([
      supabase.from('budget_categories').select('*').eq('user_id', userId),
      supabase.from('expenses').select('*').eq('user_id', userId).order('expense_date', { ascending: false }).limit(50)
    ])
    if (catRes.data) setCategories(catRes.data)
    if (expRes.data) setExpenses(expRes.data)
    setLoading(false)
  }

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCatName || !newCatLimit) return
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899']
    const color = colors[categories.length % colors.length]
    await supabase.from('budget_categories').insert({
      user_id: userId,
      name: newCatName,
      budget_limit: parseInt(newCatLimit),
      color,
    })
    setNewCatName('')
    setNewCatLimit('')
    setShowAddCategory(false)
    await loadData()
  }

  const addExpense = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newExpAmount || !newExpCatId) return
    await supabase.from('expenses').insert({
      user_id: userId,
      category_id: newExpCatId,
      amount: parseInt(newExpAmount),
      description: newExpDesc,
      expense_date: new Date().toISOString().split('T')[0],
    })
    setNewExpAmount('')
    setNewExpDesc('')
    setShowAddExpense(false)
    await loadData()
  }

  const deleteExpense = async (id: string) => {
    await supabase.from('expenses').delete().eq('id', id)
    setExpenses(prev => prev.filter(e => e.id !== id))
  }

  const getSpentByCategory = (categoryId: string) => {
    return expenses
      .filter(e => e.category_id === categoryId)
      .reduce((sum, e) => sum + e.amount, 0)
  }

  const totalBudget = categories.reduce((sum, c) => sum + c.budget_limit, 0)
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0)

  if (loading) return <div className="py-8 text-center text-muted-foreground">로딩 중...</div>

  return (
    <div className="flex flex-col gap-6">
      {/* 요약 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">총 예산</div>
            <div className="mt-1 text-3xl font-bold">{totalBudget.toLocaleString()}원</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">총 지출</div>
            <div className="mt-1 text-3xl font-bold text-orange-600">{totalSpent.toLocaleString()}원</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">잔여 예산</div>
            <div className={`mt-1 text-3xl font-bold ${totalBudget - totalSpent < 0 ? 'text-destructive' : 'text-green-600'}`}>
              {(totalBudget - totalSpent).toLocaleString()}원
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 카테고리별 예산 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>카테고리별 예산</CardTitle>
          <Button size="sm" onClick={() => setShowAddCategory(!showAddCategory)}>
            <Plus className="mr-1 h-4 w-4" />
            카테고리 추가
          </Button>
        </CardHeader>
        <CardContent>
          {showAddCategory && (
            <form onSubmit={addCategory} className="mb-4 flex gap-2">
              <Input
                placeholder="카테고리명 (예: 식비)"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
              />
              <Input
                type="number"
                placeholder="예산 (원)"
                value={newCatLimit}
                onChange={(e) => setNewCatLimit(e.target.value)}
                className="w-40"
              />
              <Button type="submit">추가</Button>
            </form>
          )}
          {categories.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              예산 카테고리를 추가해보세요. (예: 식비, 교통비, 문화생활 등)
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {categories.map(cat => {
                const spent = getSpentByCategory(cat.id)
                const percent = cat.budget_limit > 0 ? Math.min((spent / cat.budget_limit) * 100, 100) : 0
                const isOver = spent > cat.budget_limit
                return (
                  <div key={cat.id} className="rounded-lg border p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color }} />
                        <span className="font-medium">{cat.name}</span>
                      </div>
                      <span className="text-sm">
                        <span className={isOver ? 'text-destructive font-semibold' : ''}>{spent.toLocaleString()}</span>
                        <span className="text-muted-foreground"> / {cat.budget_limit.toLocaleString()}원</span>
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-secondary">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${percent}%`,
                          backgroundColor: isOver ? '#ef4444' : cat.color,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 지출 내역 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>최근 지출</CardTitle>
          <Button size="sm" onClick={() => setShowAddExpense(!showAddExpense)} disabled={categories.length === 0}>
            <Plus className="mr-1 h-4 w-4" />
            지출 추가
          </Button>
        </CardHeader>
        <CardContent>
          {showAddExpense && (
            <form onSubmit={addExpense} className="mb-4 flex flex-col gap-2">
              <div className="flex gap-2">
                <select
                  value={newExpCatId}
                  onChange={(e) => setNewExpCatId(e.target.value)}
                  className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  required
                >
                  <option value="">카테고리 선택</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <Input
                  type="number"
                  placeholder="금액 (원)"
                  value={newExpAmount}
                  onChange={(e) => setNewExpAmount(e.target.value)}
                  className="w-32"
                  required
                />
                <Input
                  placeholder="설명 (선택)"
                  value={newExpDesc}
                  onChange={(e) => setNewExpDesc(e.target.value)}
                />
                <Button type="submit">추가</Button>
              </div>
            </form>
          )}
          {expenses.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              아직 지출 내역이 없습니다.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {expenses.map(exp => {
                const cat = categories.find(c => c.id === exp.category_id)
                return (
                  <div key={exp.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-3">
                      {cat && <div className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color }} />}
                      <div>
                        <div className="text-sm font-medium">{exp.description || cat?.name || '지출'}</div>
                        <div className="text-xs text-muted-foreground">{exp.expense_date}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{exp.amount.toLocaleString()}원</span>
                      <button onClick={() => deleteExpense(exp.id)} className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
