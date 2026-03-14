'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

export function AuthForm() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const urlError = params.get('error')
    if (urlError) {
      setError(decodeURIComponent(urlError))
      window.history.replaceState(null, '', window.location.pathname)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName } }
      })
      if (error) setError(error.message)
    }

    setLoading(false)
  }

  const handleKakaoLogin = () => {
    setError('')
    // Use custom Kakao OAuth flow (bypasses Supabase provider's account_email requirement)
    window.location.href = '/api/auth/kakao'
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">재무 대시보드</CardTitle>
          <CardDescription>
            {isLogin ? '로그인하여 시작하세요' : '새 계정을 만드세요'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <Button
              type="button"
              onClick={handleKakaoLogin}
              className="w-full bg-[#FEE500] text-[#000000] hover:bg-[#FDD835] font-medium"
            >
              <svg viewBox="0 0 24 24" className="mr-2 h-5 w-5" fill="currentColor">
                <path d="M12 3C6.477 3 2 6.463 2 10.691c0 2.722 1.804 5.108 4.508 6.445-.198.74-.716 2.68-.82 3.094-.126.505.185.497.389.362.16-.106 2.553-1.735 3.585-2.44.764.112 1.553.17 2.338.17 5.523 0 10-3.463 10-7.63C22 6.463 17.523 3 12 3" />
              </svg>
              카카오로 시작하기
            </Button>

            <div className="flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">또는</span>
              <Separator className="flex-1" />
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {!isLogin && (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="displayName">이름</Label>
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="홍길동"
                  />
                </div>
              )}
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">이메일</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="password">비밀번호</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6자 이상"
                  required
                  minLength={6}
                />
              </div>
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? '처리 중...' : isLogin ? '이메일로 로그인' : '이메일로 회원가입'}
              </Button>
              <button
                type="button"
                onClick={() => { setIsLogin(!isLogin); setError('') }}
                className="text-sm text-muted-foreground hover:text-foreground text-center"
              >
                {isLogin ? '계정이 없으신가요? 회원가입' : '이미 계정이 있으신가요? 로그인'}
              </button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
