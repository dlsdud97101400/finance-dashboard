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
import { addExpense, type BudgetCategory } from '@/lib/ledger-queries'

interface ExpenseFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  categories: BudgetCategory[]
  defaultDate?: string
  onAdded: () => void
}

const PAYMENT_METHODS = ['현금', '카드', '계좌이체']

export function ExpenseForm({ open, onOpenChange, userId, categories, defaultDate, onAdded }: ExpenseFormProps) {
  const today = defaultDate || new Date().toISOString().split('T')[0]
  const [categoryId, setCategoryId] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [expenseDate, setExpenseDate] = useState(today)
  const [paymentMethod, setPaymentMethod] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount) return
    setSaving(true)
    try {
      await addExpense({
        userId,
        categoryId: categoryId || null,
        amount: parseInt(amount),
        description,
        expenseDate,
        paymentMethod: paymentMethod || undefined,
      })
      // Reset
      setCategoryId('')
      setAmount('')
      setDescription('')
      setPaymentMethod('')
      onOpenChange(false)
      onAdded()
    } catch (err) {
      console.error('지출 추가 실패:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl px-4 pb-8 pt-4">
        <SheetHeader>
          <SheetTitle>지출 추가</SheetTitle>
          <SheetDescription>새로운 지출을 기록하세요</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          {/* 금액 */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="amount">금액 (원)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="text-lg"
              autoFocus
            />
          </div>

          {/* 카테고리 */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="category">카테고리</Label>
            <select
              id="category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
            >
              <option value="">선택 안함</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* 설명 */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="desc">설명</Label>
            <Input
              id="desc"
              placeholder="예: 점심 식사"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* 날짜 */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="date">날짜</Label>
            <Input
              id="date"
              type="date"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
            />
          </div>

          {/* 결제수단 */}
          <div className="flex flex-col gap-1.5">
            <Label>결제수단</Label>
            <div className="flex gap-2">
              {PAYMENT_METHODS.map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(paymentMethod === m ? '' : m)}
                  className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                    paymentMethod === m
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border hover:bg-muted'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" disabled={saving || !amount} className="mt-2 w-full">
            {saving ? '저장 중...' : '저장'}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  )
}
