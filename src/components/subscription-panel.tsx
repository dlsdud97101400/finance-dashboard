'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Plus, X, Search } from 'lucide-react'

interface CatalogItem {
  id: string
  name: string
  category: string
  default_price: number
  description: string
}

interface UserSubscription {
  id: string
  catalog_id: string | null
  custom_name: string | null
  price: number
  billing_day: number | null
  is_shared: boolean
  shared_with: string | null
  memo: string | null
  is_active: boolean
  subscription_catalog?: CatalogItem
}

const categoryColors: Record<string, string> = {
  'OTT': 'bg-red-100 text-red-800',
  '음악': 'bg-purple-100 text-purple-800',
  '쇼핑/배달': 'bg-orange-100 text-orange-800',
  '클라우드': 'bg-blue-100 text-blue-800',
  '메신저': 'bg-yellow-100 text-yellow-800',
  'AI/생산성': 'bg-green-100 text-green-800',
  '게임': 'bg-indigo-100 text-indigo-800',
  '건강/라이프': 'bg-pink-100 text-pink-800',
}

export function SubscriptionPanel({ userId }: { userId: string }) {
  const [catalog, setCatalog] = useState<CatalogItem[]>([])
  const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([])
  const [showCatalog, setShowCatalog] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [userId])

  const loadData = async () => {
    const [catalogRes, subsRes] = await Promise.all([
      supabase.from('subscription_catalog').select('*').order('category'),
      supabase.from('user_subscriptions').select('*, subscription_catalog(*)').eq('user_id', userId)
    ])
    if (catalogRes.data) setCatalog(catalogRes.data)
    if (subsRes.data) setSubscriptions(subsRes.data)
    setLoading(false)
  }

  const addSubscription = async (item: CatalogItem) => {
    const { error } = await supabase.from('user_subscriptions').insert({
      user_id: userId,
      catalog_id: item.id,
      price: item.default_price,
      is_active: true,
    })
    if (!error) {
      await loadData()
      setShowCatalog(false)
    }
  }

  const removeSubscription = async (id: string) => {
    await supabase.from('user_subscriptions').delete().eq('id', id)
    setSubscriptions(prev => prev.filter(s => s.id !== id))
  }

  const totalMonthly = subscriptions
    .filter(s => s.is_active)
    .reduce((sum, s) => sum + s.price, 0)

  const categories = [...new Set(catalog.map(c => c.category))]

  const filteredCatalog = catalog.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchCategory = !selectedCategory || item.category === selectedCategory
    const notAdded = !subscriptions.some(s => s.catalog_id === item.id)
    return matchSearch && matchCategory && notAdded
  })

  if (loading) return <div className="py-8 text-center text-muted-foreground">로딩 중...</div>

  return (
    <div className="flex flex-col gap-6">
      {/* 요약 카드 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">월간 총 구독 비용</div>
            <div className="mt-1 text-3xl font-bold">
              {totalMonthly.toLocaleString()}원
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">활성 구독 수</div>
            <div className="mt-1 text-3xl font-bold">
              {subscriptions.filter(s => s.is_active).length}개
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">일 평균 비용</div>
            <div className="mt-1 text-3xl font-bold">
              {Math.round(totalMonthly / 30).toLocaleString()}원
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 내 구독 목록 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>내 구독 서비스</CardTitle>
          <Button size="sm" onClick={() => setShowCatalog(!showCatalog)}>
            <Plus className="mr-1 h-4 w-4" />
            구독 추가
          </Button>
        </CardHeader>
        <CardContent>
          {subscriptions.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              아직 추가된 구독 서비스가 없습니다. &quot;구독 추가&quot; 버튼을 눌러보세요.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {subscriptions.map(sub => {
                const name = sub.subscription_catalog?.name ?? sub.custom_name ?? '알 수 없음'
                const category = sub.subscription_catalog?.category ?? '기타'
                return (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className={categoryColors[category] ?? ''}>
                        {category}
                      </Badge>
                      <div>
                        <div className="font-medium">{name}</div>
                        {sub.billing_day && (
                          <div className="text-xs text-muted-foreground">
                            매월 {sub.billing_day}일 결제
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold">
                        {sub.price.toLocaleString()}원
                      </span>
                      <button
                        onClick={() => removeSubscription(sub.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 구독 카탈로그 (선택 모달) */}
      {showCatalog && (
        <Card>
          <CardHeader>
            <CardTitle>구독 서비스 카탈로그</CardTitle>
            <div className="flex flex-col gap-3 pt-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="서비스 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={selectedCategory === null ? 'default' : 'secondary'}
                  className="cursor-pointer"
                  onClick={() => setSelectedCategory(null)}
                >
                  전체
                </Badge>
                {categories.map(cat => (
                  <Badge
                    key={cat}
                    variant={selectedCategory === cat ? 'default' : 'secondary'}
                    className={`cursor-pointer ${selectedCategory !== cat ? categoryColors[cat] ?? '' : ''}`}
                    onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
                  >
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCatalog.map(item => (
                <button
                  key={item.id}
                  onClick={() => addSubscription(item)}
                  className="flex items-center justify-between rounded-lg border p-3 text-left transition-colors hover:bg-accent"
                >
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-muted-foreground">{item.description}</div>
                  </div>
                  <span className="ml-2 shrink-0 text-sm font-semibold">
                    {item.default_price > 0 ? `${item.default_price.toLocaleString()}원` : '무료'}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
