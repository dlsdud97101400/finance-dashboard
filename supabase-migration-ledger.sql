-- =============================================
-- 가계부 기능 마이그레이션
-- Supabase SQL Editor에서 실행하세요
-- =============================================

-- 1. 고정/반복 지출 테이블
CREATE TABLE recurring_expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  category_id UUID REFERENCES budget_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  amount INTEGER NOT NULL,
  expense_type TEXT NOT NULL DEFAULT 'fixed',  -- 'fixed' | 'installment'
  billing_day INTEGER CHECK (billing_day BETWEEN 1 AND 31),
  installment_total INTEGER,
  installment_remaining INTEGER,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT true,
  memo TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. expenses 테이블 컬럼 추가
ALTER TABLE expenses
  ADD COLUMN IF NOT EXISTS expense_type TEXT DEFAULT 'variable',
  ADD COLUMN IF NOT EXISTS recurring_expense_id UUID REFERENCES recurring_expenses(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS payment_method TEXT;

-- 3. RLS 정책 - recurring_expenses
ALTER TABLE recurring_expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "고정지출 조회" ON recurring_expenses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "고정지출 생성" ON recurring_expenses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "고정지출 수정" ON recurring_expenses FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "고정지출 삭제" ON recurring_expenses FOR DELETE USING (auth.uid() = user_id);
