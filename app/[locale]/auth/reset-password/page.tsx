'use client'

import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { AuthShell, FormError } from '@/components/auth-shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Link, useRouter } from '@/i18n/navigation'
import { useState, useEffect } from 'react'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [linkStatus, setLinkStatus] = useState<'checking' | 'valid' | 'invalid'>('checking')
  const router = useRouter()

  // Ensure we are in a reset-password context
  useEffect(() => {
    const supabase = createClient()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        console.log('PASSWORD_RECOVERY event received')
      }
    })

    supabase.auth.getUser().then(({ data: { user }, error }) => {
      // A network failure says nothing about the link, so leave the form usable.
      setLinkStatus(user || isAuthRetryableFetchError(error) ? 'valid' : 'invalid')
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long')
      return
    }

    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      })
      if (error) throw error
      setIsSuccess(true)
      
      // Auto-redirect to login after 3 seconds
      setTimeout(() => {
        router.push('/auth/login')
      }, 3000)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <AuthShell
        focusTitle
        title="Password updated"
        description="You can now sign in with your new password. Taking you to the sign-in page..."
      >
        <Button asChild>
          <Link href="/auth/login">Sign in now</Link>
        </Button>
      </AuthShell>
    )
  }

  if (linkStatus === 'invalid') {
    return (
      <AuthShell
        focusTitle
        title="This link is invalid or has expired"
        description="Please request a new password reset link."
      >
        <Button asChild>
          <Link href="/auth/forgot-password">Request a new link</Link>
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Set a new password" description="Use at least 8 characters.">
      <form onSubmit={handleUpdatePassword} className="space-y-5">
        <div className="grid gap-2">
          <Label htmlFor="password">New password</Label>
          <Input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="confirm-password">New password again</Label>
          <Input
            id="confirm-password"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>

        {error && <FormError>{error}</FormError>}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isLoading || linkStatus === 'checking'}
        >
          {isLoading ? 'Updating...' : 'Update password'}
        </Button>
      </form>
    </AuthShell>
  )
}
