import { cn } from '@/shared/lib'

type Props = {
  className?: string
}

export function Logo({ className }: Props) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <img src="/logo.png" alt="Invoicely DEV" className="h-12 w-12 rounded-2xl" />
      <div className="leading-none">
        <div className="text-2xl font-bold tracking-tight">
          <span className="text-ink">Invoicely</span>{' '}
          <span className="text-brand">DEV</span>
        </div>
        <div className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.25em] text-muted-foreground">
          Invoice Generator
        </div>
      </div>
    </div>
  )
}
