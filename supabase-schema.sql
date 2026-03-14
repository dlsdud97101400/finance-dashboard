-- =============================================
-- 통합 재무 대시보드 DB 스키마
-- =============================================

-- 1. 구독 서비스 카탈로그 (사전 등록된 서비스 목록)
CREATE TABLE subscription_catalog (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  default_price INTEGER NOT NULL DEFAULT 0,
  logo_url TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. 사용자 프로필
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  display_name TEXT,
  monthly_income INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. 사용자별 구독 내역
CREATE TABLE user_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  catalog_id UUID REFERENCES subscription_catalog(id),
  custom_name TEXT,
  price INTEGER NOT NULL DEFAULT 0,
  billing_day INTEGER CHECK (billing_day BETWEEN 1 AND 31),
  is_shared BOOLEAN DEFAULT false,
  shared_with TEXT,
  memo TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. 예산 카테고리
CREATE TABLE budget_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  budget_limit INTEGER NOT NULL DEFAULT 0,
  color TEXT DEFAULT '#6366f1',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. 지출 내역
CREATE TABLE expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  category_id UUID REFERENCES budget_categories(id),
  amount INTEGER NOT NULL,
  description TEXT,
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. 관심 종목 (ETF/주식)
CREATE TABLE watchlist (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  symbol TEXT NOT NULL,
  name TEXT NOT NULL,
  market TEXT DEFAULT 'KRX',
  memo TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- RLS (행 수준 보안) 정책
-- =============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchlist ENABLE ROW LEVEL SECURITY;

-- 카탈로그는 누구나 조회 가능
ALTER TABLE subscription_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "카탈로그 조회" ON subscription_catalog FOR SELECT USING (true);

-- 프로필: 본인만 조회/수정
CREATE POLICY "프로필 조회" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "프로필 수정" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "프로필 생성" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- 구독: 본인만
CREATE POLICY "구독 조회" ON user_subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "구독 생성" ON user_subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "구독 수정" ON user_subscriptions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "구독 삭제" ON user_subscriptions FOR DELETE USING (auth.uid() = user_id);

-- 예산: 본인만
CREATE POLICY "예산 조회" ON budget_categories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "예산 생성" ON budget_categories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "예산 수정" ON budget_categories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "예산 삭제" ON budget_categories FOR DELETE USING (auth.uid() = user_id);

-- 지출: 본인만
CREATE POLICY "지출 조회" ON expenses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "지출 생성" ON expenses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "지출 수정" ON expenses FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "지출 삭제" ON expenses FOR DELETE USING (auth.uid() = user_id);

-- 관심종목: 본인만
CREATE POLICY "관심종목 조회" ON watchlist FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "관심종목 생성" ON watchlist FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "관심종목 삭제" ON watchlist FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- 구독 서비스 카탈로그 시드 데이터
-- =============================================
INSERT INTO subscription_catalog (name, category, default_price, description) VALUES
-- OTT
('넷플릭스 스탠다드', 'OTT', 13500, '광고 없는 스탠다드 요금제'),
('넷플릭스 프리미엄', 'OTT', 17000, '4K UHD 프리미엄 요금제'),
('넷플릭스 광고형', 'OTT', 5500, '광고 포함 기본 요금제'),
('티빙 스탠다드', 'OTT', 13900, '티빙 스탠다드 요금제'),
('티빙 프리미엄', 'OTT', 17000, '티빙 프리미엄 요금제'),
('웨이브 스탠다드', 'OTT', 10900, '웨이브 스탠다드 요금제'),
('티빙+웨이브 결합', 'OTT', 15000, '티빙+웨이브 통합 요금제'),
('디즈니+ 스탠다드', 'OTT', 9900, '디즈니플러스 스탠다드'),
('디즈니+ 프리미엄', 'OTT', 13900, '디즈니플러스 프리미엄'),
('쿠팡플레이', 'OTT', 7890, '쿠팡 로켓와우 포함'),
('왓챠', 'OTT', 7900, '왓챠 기본 요금제'),
('애플 TV+', 'OTT', 9900, '애플 TV+ 월간'),
('유튜브 프리미엄', 'OTT', 14900, '유튜브 프리미엄 개인'),
('유튜브 프리미엄 패밀리', 'OTT', 23900, '유튜브 프리미엄 가족'),

-- 음악
('스포티파이 프리미엄', '음악', 10900, '스포티파이 개인'),
('멜론', '음악', 10900, '멜론 스트리밍 무제한'),
('지니뮤직', '음악', 10900, '지니뮤직 스트리밍'),
('플로(FLO)', '음악', 10900, '플로 무제한 듣기'),
('애플 뮤직', '음악', 11000, '애플 뮤직 개인'),
('유튜브 뮤직', '음악', 10900, '유튜브 뮤직 프리미엄'),
('벅스', '음악', 7900, '벅스 스트리밍'),
('바이브(VIBE)', '음악', 10900, '네이버 바이브'),

-- 쇼핑/배달
('쿠팡 로켓와우', '쇼핑/배달', 7890, '무료배송+쿠팡플레이'),
('배민클럽', '쇼핑/배달', 1990, '배달의민족 무료배달'),
('네이버플러스 멤버십', '쇼핑/배달', 4900, '네이버 적립+혜택'),
('SSG 유니버스클럽', '쇼핑/배달', 4900, '신세계 통합 멤버십'),
('컬리 멤버스', '쇼핑/배달', 1900, '마켓컬리 무료배송'),

-- 클라우드/스토리지
('iCloud+ 50GB', '클라우드', 1100, '애플 iCloud 50GB'),
('iCloud+ 200GB', '클라우드', 3300, '애플 iCloud 200GB'),
('iCloud+ 2TB', '클라우드', 11100, '애플 iCloud 2TB'),
('네이버 MyBox 80GB', '클라우드', 1650, '네이버 클라우드 80GB'),
('네이버 MyBox 2TB', '클라우드', 11000, '네이버 클라우드 2TB'),
('구글 One 100GB', '클라우드', 2400, '구글 드라이브 100GB'),
('구글 One 2TB', '클라우드', 11900, '구글 드라이브 2TB'),
('드롭박스 Plus', '클라우드', 13200, '드롭박스 2TB'),

-- 메신저/SNS
('카카오톡 이모티콘 플러스', '메신저', 3900, '이모티콘 무제한'),
('카카오톡 톡서랍 플러스', '메신저', 990, '채팅 백업 무제한'),
('인스타그램/페이스북 구독', '메신저', 14900, '메타 광고 제거'),

-- AI/생산성
('ChatGPT Plus', 'AI/생산성', 30000, 'OpenAI GPT-4o 등'),
('ChatGPT Pro', 'AI/생산성', 300000, 'OpenAI 최상위 요금제'),
('Claude Pro', 'AI/생산성', 30000, 'Anthropic Claude Pro'),
('Claude Max 5x', 'AI/생산성', 130000, 'Claude Max 5배'),
('Claude Max 20x', 'AI/생산성', 260000, 'Claude Max 20배'),
('Gemini Advanced', 'AI/생산성', 29000, '구글 Gemini 고급'),
('Notion Plus', 'AI/생산성', 12000, 'Notion 유료 요금제'),
('Figma Professional', 'AI/생산성', 15000, 'Figma 프로'),
('GitHub Copilot', 'AI/생산성', 13000, 'AI 코딩 어시스턴트'),
('Microsoft 365 Personal', 'AI/생산성', 8900, 'MS 오피스 개인'),
('Canva Pro', 'AI/생산성', 14900, '캔바 프로'),

-- 게임
('PS Plus Essential', '게임', 7400, '플레이스테이션 기본'),
('PS Plus Extra', '게임', 12400, '플레이스테이션 엑스트라'),
('Xbox Game Pass Core', '게임', 7900, '엑스박스 코어'),
('Xbox Game Pass Ultimate', '게임', 18900, '엑스박스 얼티밋'),
('Nintendo Switch Online', '게임', 4900, '닌텐도 온라인'),
('스팀 (평균 월 지출)', '게임', 0, '스팀 게임 구매'),

-- 건강/라이프
('삼성 헬스+', '건강/라이프', 4900, '삼성 헬스 프리미엄'),
('나이키 런 클럽', '건강/라이프', 0, '무료'),
('캐시워크', '건강/라이프', 0, '무료'),
('밀리의서재', '건강/라이프', 9900, '전자책 구독'),
('리디셀렉트', '건강/라이프', 9900, '전자책 구독'),
('윌라', '건강/라이프', 9900, '오디오북');

-- =============================================
-- 프로필 자동 생성 트리거
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (new.id, new.raw_user_meta_data->>'display_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
