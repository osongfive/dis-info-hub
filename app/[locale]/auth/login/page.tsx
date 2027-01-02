'use client'

import { createClient } from '@/lib/supabase/client'
import { safeRedirectPath } from '@/lib/security'
import { AuthShell, FormError } from '@/components/auth-shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Link } from '@/i18n/navigation'
import { useRouter, useSearchParams, useParams } from 'next/navigation'
import { useState, Suspense } from 'react'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const searchParams = useSearchParams()
  const [error, setError] = useState<string | null>(
    searchParams.has('error')
      ? 'That link is invalid or has expired. Please request a new password reset link.'
      : null
  )
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const params = useParams()
  
  const locale = params?.locale || 'en'

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push(safeRedirectPath(searchParams.get('redirect'), window.location.origin, `/${locale}/admin`))
      router.refresh()
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell
      title="Admin sign in"
      description="For administrators who manage school documents."
      back={{ href: '/', label: 'Back to the home page' }}
    >
      <form onSubmit={handleLogin} className="space-y-5">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>

        {error && <FormError>{error}</FormError>}

        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign in'}
        </Button>
        <Link href="/auth/forgot-password" className="inline-block py-2 font-semibold underline">
          Forgot your password?
        </Link>
      </form>

      <div className="mt-8 border-t-2 border-border pt-5 text-muted-foreground">
        <p>
          Need an account?{' '}
          <Link href="/auth/request-admin" className="inline-block py-1 font-semibold text-foreground underline">
            Request admin access
          </Link>
        </p>
        <p>
          Trouble signing in? Email{' '}
          <a href="mailto:2029jalee@dis.sc.kr" className="inline-block py-1 font-semibold text-foreground underline">2029jalee@dis.sc.kr</a>
        </p>
      </div>
    </AuthShell>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <LoginForm />
    </Suspense>
  )
}
