import { useForm } from '@tanstack/react-form'
import { createEmptyInvoice } from '@/entities/invoice'

export function useInvoiceForm() {
  return useForm({ defaultValues: createEmptyInvoice() })
}

export type InvoiceForm = ReturnType<typeof useInvoiceForm>
