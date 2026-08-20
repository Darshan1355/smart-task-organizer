'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { toast } from 'sonner'

import { useAuth } from '@/lib/auth-context'
import { ApiError } from '@/lib/api-client'

function validateUsername(v: string) {
  if (!v) return 'Username is required.'
  if (v.length > 20) return 'Max 20 characters.'
  if (!/[a-zA-Z]/.test(v)) return 'Must contain at least one letter.'
  return ''
}
function validatePassword(v: string) {
  if (!v) return 'Password is required.'
  if (v.length < 6) return 'At least 6 characters.'
  if (!/[a-z]/.test(v)) return 'Must include a lowercase letter.'
  if (!/[A-Z]/.test(v)) return 'Must include an uppercase letter.'
  if (!/[^a-zA-Z0-9]/.test(v)) return 'Must include a symbol.'
  return ''
}

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [touched, setTouched] = useState({ username: false, password: false })
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const usernameErr = touched.username ? validateUsername(username) : ''
  const passwordErr = touched.password ? validatePassword(password) : ''
  const isValid = !validateUsername(username) && !validatePassword(password)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setTouched({ username: true, password: true })
    if (!isValid) return
    setLoading(true)
    setFormError('')

    try {
      const authenticatedUser = await login(username, password)
      toast.success('Welcome back!')
      router.push(authenticatedUser.role === 'admin' ? '/admin' : '/dashboard')
    } catch (err: any) {
      setFormError(err.message || 'Invalid username or password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-sm shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl">Sign in</CardTitle>
        <CardDescription>Enter your username and password to continue.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="login-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="username">Username <span className="text-destructive" aria-hidden="true">*</span></Label>
            <Input
              id="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, username: true }))}
              aria-invalid={!!usernameErr}
              aria-describedby={usernameErr ? 'username-error' : undefined}
              maxLength={10}
              placeholder="e.g. alexr"
            />
            {usernameErr && <p id="username-error" className="text-xs text-destructive">{usernameErr}</p>}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password <span className="text-destructive" aria-hidden="true">*</span></Label>
              <Link href="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                aria-invalid={!!passwordErr}
                aria-describedby={passwordErr ? 'password-error' : undefined}
                className="pr-10"
              />
              <button
                type="button"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {passwordErr && <p id="password-error" className="text-xs text-destructive">{passwordErr}</p>}
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col gap-3">
        <Button form="login-form" type="submit" className="w-full" disabled={!isValid || loading} aria-busy={loading}>
          {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Signing in…</> : 'Sign in'}
        </Button>
        <p className="text-sm text-center text-muted-foreground">
          No account?{' '}
          <Link href="/signup" className="text-primary font-medium hover:underline">Create one</Link>
        </p>
        <p className="text-xs text-center text-muted-foreground">
          Demo: use any username/password. Try <code className="bg-muted px-1 rounded">admin</code> for the admin view.
        </p>
      </CardFooter>
    </Card>
  )
}
