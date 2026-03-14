import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const KAKAO_REST_API_KEY = '253d4a20202d591ac2a45e02fbccd864'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const errorParam = searchParams.get('error')

  if (errorParam || !code) {
    return NextResponse.redirect(`${origin}?error=kakao_auth_failed`)
  }

  const REDIRECT_URI = `${origin}/api/auth/kakao/callback`

  try {
    // 1. Exchange code for Kakao access token
    const tokenRes = await fetch('https://kauth.kakao.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: KAKAO_REST_API_KEY,
        redirect_uri: REDIRECT_URI,
        code,
      }),
    })

    if (!tokenRes.ok) {
      const err = await tokenRes.text()
      console.error('Kakao token error:', err)
      return NextResponse.redirect(`${origin}?error=${encodeURIComponent('token_failed:' + err.slice(0, 200))}`)
    }

    const tokenData = await tokenRes.json()

    // 2. Get user info from Kakao
    const userRes = await fetch('https://kapi.kakao.com/v2/user/me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })

    if (!userRes.ok) {
      return NextResponse.redirect(`${origin}?error=kakao_user_failed`)
    }

    const kakaoUser = await userRes.json()
    const kakaoId = String(kakaoUser.id)
    const nickname = kakaoUser.properties?.nickname || kakaoUser.kakao_account?.profile?.nickname || '카카오 사용자'
    const profileImage = kakaoUser.properties?.profile_image || kakaoUser.kakao_account?.profile?.profile_image_url || null

    // 3. Create/sign in Supabase user with deterministic credentials
    const kakaoEmail = `kakao_${kakaoId}@kakao.local`
    const kakaoPassword = `kpw_${kakaoId}_${KAKAO_REST_API_KEY.slice(0, 12)}`

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    // Try sign in first
    let session = null
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: kakaoEmail,
      password: kakaoPassword,
    })

    if (!signInError && signInData.session) {
      session = signInData.session
    } else {
      // Sign up new user
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: kakaoEmail,
        password: kakaoPassword,
        options: {
          data: {
            display_name: nickname,
            avatar_url: profileImage,
            provider: 'kakao',
            kakao_id: kakaoId,
          },
        },
      })

      if (signUpError) {
        console.error('Supabase signup error:', signUpError.message)
        return NextResponse.redirect(`${origin}?error=${encodeURIComponent(signUpError.message)}`)
      }

      if (signUpData.session) {
        session = signUpData.session
      } else {
        // Email confirmation might be required - try signing in
        const { data: retryData, error: retryError } = await supabase.auth.signInWithPassword({
          email: kakaoEmail,
          password: kakaoPassword,
        })
        if (!retryError && retryData.session) {
          session = retryData.session
        } else {
          return NextResponse.redirect(`${origin}?error=email_confirm_required`)
        }
      }
    }

    if (!session) {
      return NextResponse.redirect(`${origin}?error=no_session`)
    }

    // 4. Redirect with tokens in URL hash (client will pick these up)
    return NextResponse.redirect(
      `${origin}#access_token=${session.access_token}&refresh_token=${session.refresh_token}&token_type=bearer&type=kakao`
    )
  } catch (err) {
    console.error('Kakao auth error:', err)
    return NextResponse.redirect(`${origin}?error=kakao_unexpected`)
  }
}
