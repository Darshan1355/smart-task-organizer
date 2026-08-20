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
import { useAuth } from '@/lib/auth-context'
import { toast } from 'sonner'

function validateName(v: string) {
  if (!v.trim()) return 'Name is required.'
  return ''
}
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

export default function SignupPage() {
  const router = useRouter()
  const { register } = useAuth()
  const [form, setForm] = useState({ name: '', username: '', password: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [touched, setTouched] = useState({ name: false, username: false, password: false, confirm: false })
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }
  function touch(field: keyof typeof touched) {
    return () => setTouched((t) => ({ ...t, [field]: true }))
  }

  const errors = {
    name: touched.name ? validateName(form.name) : '',
    username: touched.username ? validateUsername(form.username) : '',
    password: touched.password ? validatePassword(form.password) : '',
    confirm: touched.confirm && form.confirm !== form.password ? 'Passwords do not match.' : '',
  }
  const isValid = !validateName(form.name) && !validateUsername(form.username) && !validatePassword(form.password) && form.confirm === form.password

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setTouched({ name: true, username: true, password: true, confirm: true })
    if (!isValid) return
    setLoading(true)
    setServerError('')

    try {
      await register(form.name, form.username, form.password)
      toast.success('Account created! Welcome.')
      router.push('/dashboard')
    } catch (err: any) {
      setServerError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-sm shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl">Create account</CardTitle>
        <CardDescription>Fill in your details to get started.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="signup-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name <span className="text-destructive" aria-hidden="true">*</span></Label>
            <Input id="name" value={form.name} onChange={set('name')} onBlur={touch('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-error' : undefined} placeholder="Alex Rivera" />
            {errors.name && <p id="name-error" className="text-xs text-destructive">{errors.name}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="username">Username <span className="text-destructive" aria-hidden="true">*</span></Label>
            <Input id="username" autoComplete="username" value={form.username} onChange={set('username')} onBlur={touch('username')} maxLength={10} placeholder="max 10 chars" aria-invalid={!!errors.username} aria-describedby={errors.username ? 'username-error' : undefined} />
            {errors.username && <p id="username-error" className="text-xs text-destructive">{errors.username}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password <span className="text-destructive" aria-hidden="true">*</span></Label>
            <div className="relative">
              <Input id="password" type={showPw ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={set('password')} onBlur={touch('password')} className="pr-10" aria-invalid={!!errors.password} aria-describedby="password-error password-hint" />
              <button type="button" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password
              ? <p id="password-error" className="text-xs text-destructive">{errors.password}</p>
              : <p id="password-hint" className="text-xs text-muted-foreground">Min 6 chars, uppercase, lowercase, symbol.</p>
            }
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm">Confirm password <span className="text-destructive" aria-hidden="true">*</span></Label>
            <div className="relative">
              <Input id="confirm" type={showConfirm ? 'text' : 'password'} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} onBlur={touch('confirm')} className="pr-10" aria-invalid={!!errors.confirm} aria-describedby={errors.confirm ? 'confirm-error' : undefined} />
              <button type="button" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowConfirm((v) => !v)} aria-label={showConfirm ? 'Hide password' : 'Show password'}>
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirm && <p id="confirm-error" className="text-xs text-destructive">{errors.confirm}</p>}
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col gap-3">
        <Button form="signup-form" type="submit" className="w-full" disabled={!isValid || loading} aria-busy={loading}>
          {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Creating account…</> : 'Create account'}
        </Button>
        <p className="text-sm text-center text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="text-primary font-medium hover:underline">Sign in</Link>
        </p>
      </CardFooter>
    </Card>
  )
}
