import { Zap } from 'lucide-react'
import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex items-center gap-2.5 px-6 py-4 border-b border-border">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
          <Zap className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
        </div>
        <Link href="/" className="text-sm font-bold tracking-tight text-foreground">
          Smart Task Organizer
        </Link>
      </div>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        {children}
      </main>
      <footer className="py-4 text-center text-xs text-muted-foreground border-t border-border">
        Smart Task Organizer v1.0 &middot; <Link href="#" className="hover:text-foreground">Support</Link>
      </footer>
    </div>
  )
}
