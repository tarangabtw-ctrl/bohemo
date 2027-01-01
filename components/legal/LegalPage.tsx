export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-container-read px-4 py-6 md:py-10">
      <p className="mb-3 rounded-md bg-warning-soft px-3 py-2 text-[13px] font-semibold text-warning">Draft: to be reviewed by a lawyer before payments go live.</p>
      <h1 className="font-display text-display-m font-extrabold text-text-strong">{title}</h1>
      <p className="mt-2 font-mono text-data-sm text-text-muted">Last updated: {updated}</p>
      <div className="mt-6 grid gap-4 text-body text-text-body [&_h2]:mt-4 [&_h2]:font-display [&_h2]:text-title-2 [&_h2]:font-bold [&_h2]:text-text-strong [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5 [&_a]:text-text-link [&_a]:underline">
        {children}
      </div>
    </article>
  )
}
