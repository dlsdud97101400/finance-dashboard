import { supabase } from './supabase'

// ==========================================
// Types
// ==========================================

export interface BudgetCategory {
  id: string
  user_id: string
  name: string
  budget_limit: number
  color: string
  created_at: string
}

export interface Expense {
  id: string
  user_id: string
  category_id: string | null
  amount: number
  description: string | null
  expense_date: string
  expense_type: string
  recurring_expense_id: string | null
  payment_method: string | null
  created_at: string
}

export interface RecurringExpense {
  id: string
  user_id: string
  category_id: string | null
  name: string
  amount: number
  expense_type: string // 'fixed' | 'installment'
  billing_day: number | null
  installment_total: number | null
  installment_remaining: number | null
  start_date: string
  end_date: string | null
  is_active: boolean
  memo: string | null
  created_at: string
}

// ==========================================
// Default categories with colors
// ==========================================

const DEFAULT_CATEGORIES: { name: string; color: string; budget_limit: number }[] = [
  { name: '적금/예금', color: '#3b82f6', budget_limit: 0 },
  { name: '대출', color: '#ef4444', budget_limit: 0 },
  { name: '주식/투자', color: '#8b5cf6', budget_limit: 0 },
  { name: '교통', color: '#f97316', budget_limit: 0 },
  { name: '통신', color: '#06b6d4', budget_limit: 0 },
  { name: '보험', color: '#14b8a6', budget_limit: 0 },
  { name: '구독료', color: '#a855f7', budget_limit: 0 },
  { name: '병원비', color: '#ec4899', budget_limit: 0 },
  { name: '강의료', color: '#6366f1', budget_limit: 0 },
  { name: '카드할부', color: '#f43f5e', budget_limit: 0 },
  { name: '식비', color: '#22c55e', budget_limit: 0 },
  { name: '쇼핑', color: '#eab308', budget_limit: 0 },
  { name: '여가', color: '#0ea5e9', budget_limit: 0 },
  { name: '기타', color: '#78716c', budget_limit: 0 },
]

// ==========================================
// Category queries
// ==========================================

export async function getCategories(userId: string) {
  const { data, error } = await supabase
    .from('budget_categories')
    .select('*')
    .eq('user_id', userId)
    .order('created_at')
  if (error) throw error
  return data as BudgetCategory[]
}

export async function ensureDefaultCategories(userId: string) {
  const existing = await getCategories(userId)
  if (existing.length > 0) return existing

  const rows = DEFAULT_CATEGORIES.map(c => ({
    user_id: userId,
    name: c.name,
    color: c.color,
    budget_limit: c.budget_limit,
  }))
  const { data, error } = await supabase
    .from('budget_categories')
    .insert(rows)
    .select()
  if (error) throw error
  return data as BudgetCategory[]
}

// ==========================================
// Expense queries
// ==========================================

export async function getMonthlyExpenses(userId: string, year: number, month: number) {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(year, month, 0).getDate()
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .eq('user_id', userId)
    .gte('expense_date', startDate)
    .lte('expense_date', endDate)
    .order('expense_date', { ascending: false })
  if (error) throw error
  return data as Expense[]
}

export async function addExpense(params: {
  userId: string
  categoryId: string | null
  amount: number
  description: string
  expenseDate: string
  paymentMethod?: string
  expenseType?: string
  recurringExpenseId?: string
}) {
  const { data, error } = await supabase
    .from('expenses')
    .insert({
      user_id: params.userId,
      category_id: params.categoryId,
      amount: params.amount,
      description: params.description,
      expense_date: params.expenseDate,
      payment_method: params.paymentMethod || null,
      expense_type: params.expenseType || 'variable',
      recurring_expense_id: params.recurringExpenseId || null,
    })
    .select()
    .single()
  if (error) throw error
  return data as Expense
}

export async function deleteExpense(id: string) {
  const { error } = await supabase.from('expenses').delete().eq('id', id)
  if (error) throw error
}

// ==========================================
// Recurring expense queries
// ==========================================

export async function getRecurringExpenses(userId: string) {
  const { data, error } = await supabase
    .from('recurring_expenses')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('billing_day')
  if (error) throw error
  return data as RecurringExpense[]
}

export async function addRecurringExpense(params: {
  userId: string
  categoryId: string | null
  name: string
  amount: number
  expenseType: string
  billingDay: number
  installmentTotal?: number
  installmentRemaining?: number
  memo?: string
}) {
  const { data, error } = await supabase
    .from('recurring_expenses')
    .insert({
      user_id: params.userId,
      category_id: params.categoryId,
      name: params.name,
      amount: params.amount,
      expense_type: params.expenseType,
      billing_day: params.billingDay,
      installment_total: params.installmentTotal || null,
      installment_remaining: params.installmentRemaining || null,
      memo: params.memo || null,
    })
    .select()
    .single()
  if (error) throw error
  return data as RecurringExpense
}

export async function deleteRecurringExpense(id: string) {
  const { error } = await supabase
    .from('recurring_expenses')
    .update({ is_active: false })
    .eq('id', id)
  if (error) throw error
}

export async function applyRecurringExpenses(userId: string, year: number, month: number) {
  const recurring = await getRecurringExpenses(userId)
  const results: Expense[] = []

  for (const r of recurring) {
    const day = Math.min(r.billing_day || 1, new Date(year, month, 0).getDate())
    const expenseDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`

    // Check if already applied this month
    const { data: existing } = await supabase
      .from('expenses')
      .select('id')
      .eq('recurring_expense_id', r.id)
      .eq('expense_date', expenseDate)
      .limit(1)

    if (existing && existing.length > 0) continue

    const expense = await addExpense({
      userId,
      categoryId: r.category_id,
      amount: r.amount,
      description: r.name,
      expenseDate,
      expenseType: 'fixed_generated',
      recurringExpenseId: r.id,
    })
    results.push(expense)

    // Decrement installment
    if (r.expense_type === 'installment' && r.installment_remaining !== null) {
      const newRemaining = r.installment_remaining - 1
      if (newRemaining <= 0) {
        await supabase
          .from('recurring_expenses')
          .update({ installment_remaining: 0, is_active: false })
          .eq('id', r.id)
      } else {
        await supabase
          .from('recurring_expenses')
          .update({ installment_remaining: newRemaining })
          .eq('id', r.id)
      }
    }
  }

  return results
}

// ==========================================
// Summary helpers
// ==========================================

export function calcMonthlySummary(expenses: Expense[], categories: BudgetCategory[]) {
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0)
  const fixedSpent = expenses
    .filter(e => e.expense_type === 'fixed_generated')
    .reduce((sum, e) => sum + e.amount, 0)
  const variableSpent = totalSpent - fixedSpent
  const totalBudget = categories.reduce((sum, c) => sum + c.budget_limit, 0)

  const byCategory = new Map<string, number>()
  for (const e of expenses) {
    if (e.category_id) {
      byCategory.set(e.category_id, (byCategory.get(e.category_id) || 0) + e.amount)
    }
  }

  const byDate = new Map<string, Expense[]>()
  for (const e of expenses) {
    const list = byDate.get(e.expense_date) || []
    list.push(e)
    byDate.set(e.expense_date, list)
  }

  return { totalSpent, fixedSpent, variableSpent, totalBudget, byCategory, byDate }
}
