'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, TrendingUp } from 'lucide-react'

interface WatchlistItem {
  id: string
  symbol: string
  name: string
  market: string
  memo: string | null
}

const popularETFs = [
  { symbol: '069500', name: 'KODEX 200', market: 'KRX' },
  { symbol: '371460', name: 'TIGER 차이나전기차SOLACTIVE', market: 'KRX' },
  { symbol: '379800', name: 'KODEX 미국S&P500TR', market: 'KRX' },
  { symbol: '381180', name: 'TIGER 미국나스닥100', market: 'KRX' },
  { symbol: '411060', name: 'ACE 미국배당다우존스', market: 'KRX' },
  { symbol: '461930', name: 'TIGER 미국테크TOP10INDXX', market: 'KRX' },
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF', market: 'NYSE' },
  { symbol: 'QQQ', name: 'Invesco QQQ Trust', market: 'NASDAQ' },
  { symbol: 'VOO', name: 'Vanguard S&P 500 ETF', market: 'NYSE' },
  { symbol: 'SCHD', name: 'Schwab US Dividend Equity ETF', market: 'NYSE' },
  { symbol: 'VTI', name: 'Vanguard Total Stock Market ETF', market: 'NYSE' },
  { symbol: 'TQQQ', name: 'ProShares UltraPro QQQ', market: 'NASDAQ' },
]

export function WatchlistPanel({ userId }: { userId: string }) {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [customSymbol, setCustomSymbol] = useState('')
  const [customName, setCustomName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [userId])

  const loadData = async () => {
    const { data } = await supabase
      .from('watchlist')
      .select('*')
      .eq('user_id', userId)
      .order('created_at')
    if (data) setWatchlist(data)
    setLoading(false)
  }

  const addToWatchlist = async (item: { symbol: string; name: string; market: string }) => {
    if (watchlist.some(w => w.symbol === item.symbol)) return
    await supabase.from('watchlist').insert({
      user_id: userId,
      symbol: item.symbol,
      name: item.name,
      market: item.market,
    })
    await loadData()
  }

  const addCustom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!customSymbol || !customName) return
    await addToWatchlist({ symbol: customSymbol.toUpperCase(), name: customName, market: 'KRX' })
    setCustomSymbol('')
    setCustomName('')
  }

  const removeFromWatchlist = async (id: string) => {
    await supabase.from('watchlist').delete().eq('id', id)
    setWatchlist(prev => prev.filter(w => w.id !== id))
  }

  if (loading) return <div className="py-8 text-center text-muted-foreground">로딩 중...</div>

  return (
    <div className="flex flex-col gap-6">
      {/* 내 관심 종목 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            내 관심 종목
          </CardTitle>
          <Button size="sm" onClick={() => setShowAdd(!showAdd)}>
            <Plus className="mr-1 h-4 w-4" />
            종목 추가
          </Button>
        </CardHeader>
        <CardContent>
          {watchlist.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              관심 종목을 추가해보세요. 인기 ETF에서 선택하거나 직접 입력할 수 있습니다.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {watchlist.map(item => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary">{item.market}</Badge>
                    <div>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.symbol}</div>
                    </div>
                  </div>
                  <button onClick={() => removeFromWatchlist(item.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 종목 추가 */}
      {showAdd && (
        <Card>
          <CardHeader>
            <CardTitle>종목 추가</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {/* 직접 입력 */}
            <form onSubmit={addCustom} className="flex gap-2">
              <Input
                placeholder="종목코드 (예: 069500)"
                value={customSymbol}
                onChange={(e) => setCustomSymbol(e.target.value)}
                className="w-40"
              />
              <Input
                placeholder="종목명 (예: KODEX 200)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
              <Button type="submit">추가</Button>
            </form>

            {/* 인기 ETF */}
            <div>
              <h4 className="mb-2 text-sm font-medium text-muted-foreground">인기 ETF</h4>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {popularETFs
                  .filter(e => !watchlist.some(w => w.symbol === e.symbol))
                  .map(etf => (
                    <button
                      key={etf.symbol}
                      onClick={() => addToWatchlist(etf)}
                      className="flex items-center justify-between rounded-lg border p-2 text-left text-sm transition-colors hover:bg-accent"
                    >
                      <div>
                        <span className="font-medium">{etf.name}</span>
                        <span className="ml-2 text-xs text-muted-foreground">{etf.symbol}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">{etf.market}</Badge>
                    </button>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
