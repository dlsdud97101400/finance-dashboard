'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2 } from 'lucide-react'
import {
  addRecurringExpense,
  deleteRecurringExpense,
  type BudgetCategory,
  type RecurringExpense,
} from '@/lib/ledger-queries'

interface RecurringManagerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  categories: BudgetCategory[]
  recurring: RecurringExpense[]
  onChanged: () => void
}

export function RecurringManager({ open, onOpenChange, userId, categories, recurring, onChanged }: RecurringManagerProps) {
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [billingDay, setBillingDay] = useState('')
  const [expenseType, setExpenseType] = useState<'fixed' | 'installment'>('fixed')
  const [installmentTotal, setInstallmentTotal] = useState('')
  const [memo, setMemo] = useState('')
  const [saving, setSaving] = useState(false)

  const catMap = new Map(categories.map(c => [c.id, c]))

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !amount || !billingDay) return
    setSaving(true)
    try {
      const total = expenseType === 'installment' ? parseInt(installmentTotal) || 0 : undefined
      await addRecurringExpense({
        userId,
        categoryId: categoryId || null,
        name,
        amount: parseInt(amount),
        expenseType,
        billingDay: parseInt(billingDay),
        installmentTotal: total,
        installmentRemaining: total,
        memo: memo || undefined,
      })
      // Reset
      setName(''); setAmount(''); setCategoryId(''); setBillingDay('')
      setExpenseType('fixed'); setInstallmentTotal(''); setMemo('')
      setShowAdd(false)
      onChanged()
    } catch (err) {
      console.error('고정지출 추가 실패:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteRecurringExpense(id)
      onChanged()
    } catch (err) {
      console.error('삭제 실패:', err)
    }
  }

  const totalMonthly = recurring.reduce((sum, r) => sum + r.amount, 0)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>고정지출 관리</SheetTitle>
          <SheetDescription>
            매월 반복되는 지출을 관리하세요 (월 합계: {totalMonthly.toLocaleString()}원)
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-3 p-4">
          {/* Existing recurring items */}
          {recurring.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              등록된 고정지출이 없습니다.
            </p>
          ) : (
            recurring.map(r => {
              const cat = r.category_id ? catMap.get(r.category_id) : null
              return (
                <div key={r.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <div className="flex items-center gap-2">
                      {cat && <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.color }} />}
                      <span className="text-sm font-medium">{r.name}</span>
                      {r.expense_type === 'installment' && (
                        <Badge variant="outline" className="text-[10px]">
                          할부 {r.installment_remaining}/{r.installment_total}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      매월 {r.billing_day}일 · {cat?.name || '미분류'}
                      {r.memo && ` · ${r.memo}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{r.amount.toLocaleString()}원</span>
                    <button onClick={() => handleDelete(r.id)} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )
            })
          )}

          {/* Add button / form */}
          {!showAdd ? (
            <Button variant="outline" onClick={() => setShowAdd(true)} className="w-full">
              <Plus className="mr-1 h-4 w-4" />
              고정지출 추가
            </Button>
          ) : (
            <form onSubmit={handleAdd} className="flex flex-col gap-3 rounded-lg border p-4">
              <div className="flex flex-col gap-1.5">
                <Label>이름</Label>
                <Input placeholder="예: 적금, 통신비" value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>금액 (원)</Label>
                <Input type="number" placeholder="0" value={amount} onChange={e => setAmount(e.target.value)} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>카테고리</Label>
                <select
                  value={categoryId}
                  onChange={e => setCategoryId(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                >
                  <option value="">선택 안함</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>결제일</Label>
                <Input type="number" min={1} max={31} placeholder="25" value={billingDay} onChange={e => setBillingDay(e.target.value)} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>유형</Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setExpenseType('fixed')}
                    className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                      expenseType === 'fixed' ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-muted'
                    }`}
                  >
                    고정
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpenseType('installment')}
                    className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                      expenseType === 'installment' ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-muted'
                    }`}
                  >
                    할부
                  </button>
                </div>
              </div>
              {expenseType === 'installment' && (
                <div className="flex flex-col gap-1.5">
                  <Label>총 할부 개월</Label>
                  <Input type="number" min={1} placeholder="12" value={installmentTotal} onChange={e => setInstallmentTotal(e.target.value)} />
                </div>
              )}
              <div className="flex flex-col gap-1.5">
                <Label>메모 (선택)</Label>
                <Input placeholder="메모" value={memo} onChange={e => setMemo(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={saving} className="flex-1">
                  {saving ? '저장 중...' : '추가'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>취소</Button>
              </div>
            </form>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
