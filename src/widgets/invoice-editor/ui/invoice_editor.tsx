import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui'
import type { InvoiceForm } from '../model/use_invoice_form'
import { ClosingSection } from './closing_section'
import { MetaSection } from './meta_section'
import { NoteSection } from './note_section'
import { PartiesSection } from './parties_section'
import { PaymentSection } from './payment_section'
import { ServicesSection } from './services_section'

type Props = {
  form: InvoiceForm
}

export function InvoiceEditor({ form }: Props) {
  return (
    <div className="grid gap-6">
      <EditorCard title="Invoice details">
        <MetaSection form={form} />
      </EditorCard>
      <EditorCard title="Parties">
        <PartiesSection form={form} />
      </EditorCard>
      <EditorCard title="Services & work summary">
        <ServicesSection form={form} />
      </EditorCard>
      <EditorCard title="Note">
        <NoteSection form={form} />
      </EditorCard>
      <EditorCard title="Payment details">
        <PaymentSection form={form} />
      </EditorCard>
      <EditorCard title="Closing">
        <ClosingSection form={form} />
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
