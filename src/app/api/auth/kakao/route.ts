import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { origin } = new URL(request.url)
  const KAKAO_REST_API_KEY = '253d4a20202d591ac2a45e02fbccd864'
  const REDIRECT_URI = `${origin}/api/auth/kakao/callback`

  const kakaoAuthUrl = new URL('https://kauth.kakao.com/oauth/authorize')
  kakaoAuthUrl.searchParams.set('client_id', KAKAO_REST_API_KEY)
  kakaoAuthUrl.searchParams.set('redirect_uri', REDIRECT_URI)
  kakaoAuthUrl.searchParams.set('response_type', 'code')
  kakaoAuthUrl.searchParams.set('scope', 'profile_nickname,profile_image')

  return NextResponse.redirect(kakaoAuthUrl.toString())
}
