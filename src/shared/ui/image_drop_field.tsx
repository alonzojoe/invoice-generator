import { useId, useState } from 'react'
import { cn, fileToDataUrl } from '@/shared/lib'
import { Button } from './button'
import { Label } from './label'

type Props = {
  label: string
  value: string | null
  onChange: (dataUrl: string | null) => void
  className?: string
}

export function ImageDropField({ label, value, onChange, className }: Props) {
  const inputId = useId()
  const [error, setError] = useState('')

  async function handleFile(file: File | undefined) {
    if (!file) return
    try {
      const dataUrl = await fileToDataUrl(file)
      setError('')
      onChange(dataUrl)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load image.')
    }
  }

  return (
    <div className={cn('grid gap-1.5', className)}>
      <Label htmlFor={inputId}>{label}</Label>
      <input
        id={inputId}
        type="file"
        accept="image/*"
        className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-secondary-foreground hover:file:bg-secondary/80"
        onChange={(e) => {
          void handleFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {value ? (
        <div className="flex items-center gap-3">
          <img
            src={value}
            alt={`${label} preview`}
            className="h-16 w-16 rounded-md border border-border bg-surface object-contain"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onChange(null)
              setError('')
            }}
          >
            Remove
          </Button>
        </div>
      ) : null}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
