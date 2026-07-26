import { cn } from '@/shared/lib'

type Props = {
  className?: string
}

export function Logo({ className }: Props) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="flex h-13 w-13 items-center justify-center rounded-2xl bg-linear-to-br from-brand to-ink shadow-sm">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 text-brand-fg">
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8.5 3.5h5l4 4v11.5a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-15.5a1 1 0 0 1 1-1z" />
            <path d="M13.5 3.5v4h4" />
            <path d="M9.75 17h4.5" />
          </g>
          <text
            x="12"
            y="14.4"
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="700"
            fill="currentColor"
            fontFamily="Poppins, ui-sans-serif, sans-serif"
          >
            $
          </text>
        </svg>
      </span>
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
