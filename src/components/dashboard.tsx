'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { SubscriptionPanel } from '@/components/subscription-panel'
import { LedgerPanel } from '@/components/ledger/ledger-panel'
import { WatchlistPanel } from '@/components/watchlist-panel'
import { CreditCard, BookOpen, TrendingUp, LogOut } from 'lucide-react'
import type { User } from '@supabase/supabase-js'

type Tab = 'subscriptions' | 'ledger' | 'watchlist'

const tabs = [
  { id: 'subscriptions' as Tab, label: '구독 관리', icon: CreditCard },
  { id: 'ledger' as Tab, label: '가계부', icon: BookOpen },
  { id: 'watchlist' as Tab, label: '투자 정보', icon: TrendingUp },
]

export function Dashboard({ user }: { user: User }) {
  const [activeTab, setActiveTab] = useState<Tab>('subscriptions')

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <h1 className="text-xl font-bold">💰 재무 대시보드</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              {user.email}
            </span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="mr-1 h-4 w-4" />
              로그아웃
            </Button>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl px-4">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* Content */}
      <main className="mx-auto max-w-6xl p-4">
        {activeTab === 'subscriptions' && <SubscriptionPanel userId={user.id} />}
        {activeTab === 'ledger' && <LedgerPanel userId={user.id} />}
        {activeTab === 'watchlist' && <WatchlistPanel userId={user.id} />}
      </main>
    </div>
  )
}
