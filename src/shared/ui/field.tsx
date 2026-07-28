import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { Label } from './label'

type Props = {
  label: string
  htmlFor: string
  error?: string
  hint?: ReactNode
  className?: string
  children: ReactNode
}

export function Field({ label, htmlFor, error, hint, className, children }: Props) {
  return (
    <div className={cn('grid gap-1.5 min-w-0', className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
