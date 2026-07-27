import { Toaster } from 'react-hot-toast'
import { InvoicePage } from '@/pages/invoice'

function App() {
  return (
    <>
      <InvoicePage />
      <Toaster
        position="top-center"
        toastOptions={{
          className: 'font-sans text-sm',
          success: { iconTheme: { primary: 'var(--color-brand)', secondary: '#fff' } },
        }}
      />
    </>
  )
}

export default App
