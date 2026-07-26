import type { ReactNode } from 'react'
import type { Invoice } from '@/entities/invoice'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui'
import { ClosingSection } from './closing_section'
import { MetaSection } from './meta_section'
import { NoteSection } from './note_section'
import { PartiesSection } from './parties_section'
import { PaymentSection } from './payment_section'
import { ServicesSection } from './services_section'

type Props = {
  invoice: Invoice
  onChange: (patch: Partial<Invoice>) => void
}

export function InvoiceEditor({ invoice, onChange }: Props) {
  return (
    <div className="grid gap-6">
      <EditorCard title="Invoice details">
        <MetaSection invoice={invoice} onChange={onChange} />
      </EditorCard>
      <EditorCard title="Parties">
        <PartiesSection invoice={invoice} onChange={onChange} />
      </EditorCard>
      <EditorCard title="Services & work summary">
        <ServicesSection invoice={invoice} onChange={onChange} />
      </EditorCard>
      <EditorCard title="Note">
        <NoteSection invoice={invoice} onChange={onChange} />
      </EditorCard>
      <EditorCard title="Payment details">
        <PaymentSection invoice={invoice} onChange={onChange} />
      </EditorCard>
      <EditorCard title="Closing">
        <ClosingSection invoice={invoice} onChange={onChange} />
      </EditorCard>
    </div>
  )
}

function EditorCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
