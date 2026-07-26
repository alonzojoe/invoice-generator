function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-semibold tracking-tight">
            Invoice Generator
          </h1>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-600">
            v0.0.0
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-16">
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-2xl font-semibold">Ready to build</h2>
          <p className="mx-auto mt-2 max-w-md text-slate-500">
            The stack is wired up (React + TypeScript + Tailwind). Start a
            feature with the spec-driven workflow: <code>/specify</code>.
          </p>
        </div>
      </main>
    </div>
  )
}

export default App
