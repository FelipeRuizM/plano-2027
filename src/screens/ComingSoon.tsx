/** A tab that later phases fill in (PLAN.md). */
export function ComingSoon({ title }: { title: string }) {
  return (
    <header>
      <h1 className="text-2xl leading-tight font-medium text-ink-0">{title}</h1>
      <p className="mt-2 text-ink-1">Esta aba chega numa próxima versão.</p>
    </header>
  )
}
