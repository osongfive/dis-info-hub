'use client'

import { AuthShell } from '@/components/auth-shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Link } from '@/i18n/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

export default function RequestAdminPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [reason, setReason] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/request-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, reason }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Failed to submit request')

      setIsSuccess(true)
      toast.success("Request submitted successfully!")
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <AuthShell
        focusTitle
        title="Request received"
        description="An administrator will review your request. If it is approved, we will email you."
      >
        <Button asChild variant="outline">
          <Link href="/auth/login">Back to sign in</Link>
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Request admin access"
      description="For authorized staff only."
      back={{ href: '/auth/login', label: 'Back to sign in' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-2">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Work email</Label>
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
          <Label htmlFor="reason">Why do you need access?</Label>
          <Textarea
            id="reason"
            placeholder="For example, I am the new department head and need to upload policy updates."
            required
            maxLength={1000}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="min-h-32"
          />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? 'Sending request...' : 'Send request'}
        </Button>
      </form>
    </AuthShell>
  )
}
