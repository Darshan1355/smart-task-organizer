'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Loader2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

import { api } from '@/lib/services/api'

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('')
  const [touched, setTouched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const error = touched && !identifier.trim() ? 'Please enter your username or email.' : ''
  const isValid = identifier.trim().length > 0

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (!isValid) return
    setLoading(true)
    try {
      await api.auth.forgotPassword(identifier)
    } catch {
      // Ignore API errors for forgot-password to maintain security
    } finally {
      setLoading(false)
      setSubmitted(true)
    }
  }

  if (submitted) {
    return (
      <Card className="w-full max-w-sm shadow-lg text-center">
        <CardContent className="pt-8 pb-6 flex flex-col items-center gap-3">
          <CheckCircle2 className="h-12 w-12 text-emerald-500" aria-hidden="true" />
          <h2 className="text-lg font-semibold">Check your inbox</h2>
          <p className="text-sm text-muted-foreground">
            If an account with <strong>{identifier}</strong> exists, we&apos;ve sent a password reset link.
          </p>
          <Link href="/login" className="text-sm text-primary font-medium hover:underline mt-2">
            Back to sign in
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-sm shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl">Forgot password</CardTitle>
        <CardDescription>
          Enter your username or email and we&apos;ll send a reset link.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="forgot-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="identifier">Username or email <span className="text-destructive" aria-hidden="true">*</span></Label>
            <Input
              id="identifier"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={!!error}
              aria-describedby={error ? 'identifier-error' : undefined}
              placeholder="alexr or alex@example.com"
            />
            {error && <p id="identifier-error" className="text-xs text-destructive">{error}</p>}
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col gap-3">
        <Button form="forgot-form" type="submit" className="w-full" disabled={!isValid || loading} aria-busy={loading}>
          {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Sending link…</> : 'Send reset link'}
        </Button>
        <Link href="/login" className="text-sm text-center text-muted-foreground hover:text-foreground">
          Back to sign in
        </Link>
      </CardFooter>
    </Card>
  )
}
