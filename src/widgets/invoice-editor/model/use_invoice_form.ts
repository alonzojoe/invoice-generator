import { useForm } from '@tanstack/react-form'
import { createEmptyInvoice, type Invoice } from '@/entities/invoice'

export function useInvoiceForm() {
  return useForm({ defaultValues: createEmptyInvoice() })
}

export type InvoiceForm = ReturnType<typeof useInvoiceForm>

/**
 * Replaces every value in the form.
 *
 * Not `form.reset(values)`: that is documented to reset to the values passed, but
 * in @tanstack/react-form 1.33 it leaves the store untouched — verified against a
 * live form, where the store and inputs both stayed empty. Assigning each
 * top-level field works, and nested objects propagate to their child fields.
 */
export function applyInvoice(form: InvoiceForm, invoice: Invoice): void {
  for (const key of Object.keys(invoice) as (keyof Invoice)[]) {
    form.setFieldValue(key, invoice[key])
  }
}
