import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth-shell'
import { Button } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'

export const metadata: Metadata = { title: "Sign-in didn't work" }

export default function AuthErrorPage() {
  return (
    <AuthShell
      title="Sign-in didn't work"
      description="There was a problem signing you in. Please try again."
    >
      <Button asChild>
        <Link href="/auth/login">Back to sign in</Link>
      </Button>
    </AuthShell>
  )
}
