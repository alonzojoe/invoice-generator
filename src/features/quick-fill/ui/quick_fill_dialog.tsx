import { useId, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import type { Invoice } from '@/entities/invoice'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
} from '@/shared/ui'
import { decryptPreset } from '../lib/decrypt_preset'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  envelope: string
  onUnlocked: (preset: Invoice) => void
}

export function QuickFillDialog({ open, onOpenChange, envelope, onUnlocked }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Unlock saved details</DialogTitle>
          <DialogDescription>
            Enter your passphrase to fill the invoice with your standing details.
          </DialogDescription>
        </DialogHeader>

        {/* Closing unmounts the dialog's contents, so this form starts clean on every
            open — a previous failure never greets the next attempt. */}
        <UnlockForm
          envelope={envelope}
          onUnlocked={(preset) => {
            onUnlocked(preset)
            onOpenChange(false)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

function UnlockForm({
  envelope,
  onUnlocked,
}: {
  envelope: string
  onUnlocked: (preset: Invoice) => void
}) {
  const id = useId()
  const [passphrase, setPassphrase] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (pending || !passphrase) return

    setPending(true)
    setError('')
    try {
      const preset = await decryptPreset(envelope, passphrase)
      toast.success('Invoice filled with your saved details.')
      onUnlocked(preset)
    } catch {
      toast.error('Incorrect passphrase.')
      setError('Incorrect passphrase.')
      setPassphrase('')
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <Field label="Passphrase" htmlFor={`${id}-pass`} error={error}>
        <Input
          id={`${id}-pass`}
          type="password"
          autoFocus
          autoComplete="off"
          value={passphrase}
          onChange={(e) => setPassphrase(e.target.value)}
          aria-invalid={error ? true : undefined}
        />
      </Field>

      <Button
        type="submit"
        disabled={pending || !passphrase}
        className="bg-brand text-brand-fg hover:bg-brand/90"
      >
        {pending ? 'Unlocking…' : 'Unlock'}
      </Button>
    </form>
  )
}
