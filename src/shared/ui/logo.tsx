import { cn } from '@/shared/lib'

type Props = {
  className?: string
}

export function Logo({ className }: Props) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="flex h-13 w-13 items-center justify-center rounded-2xl bg-linear-to-br from-brand to-ink shadow-sm">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8 text-brand-fg">
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6.5 2.5h7L18.5 7v12.5A1.5 1.5 0 0 1 17 21H6.5A1.5 1.5 0 0 1 5 19.5V4a1.5 1.5 0 0 1 1.5-1.5z" />
            <path d="M13.5 2.5V7h5" />
            <path d="M8.5 17.5h6.5" />
          </g>
          <text
            x="11.75"
            y="15"
            textAnchor="middle"
            fontSize="9"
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
