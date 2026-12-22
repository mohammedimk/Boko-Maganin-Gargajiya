import type { PageContent } from "@/lib/content";

export default function ContentPage({ content, site, children }: { content: PageContent; site: string; children?: React.ReactNode }) {
  const f = (s: string) => s.replaceAll("{site}", site);
  return (
    <article className="container-page max-w-3xl py-8">
      <h1 className="text-3xl font-bold text-herb-900">{f(content.title)}</h1>
      <p className="mt-2 text-lg text-earth-700">{f(content.description)}</p>
      {content.sections.map((s) => (
        <section key={s.heading} className="mt-8">
          <h2 className="text-xl font-bold">{s.heading}</h2>
          {s.paragraphs.map((p, i) => <p key={i} className="mt-2">{f(p)}</p>)}
          {s.bullets && <ul className="mt-2 list-disc space-y-1 pl-6">{s.bullets.map((b) => <li key={b}>{f(b)}</li>)}</ul>}
        </section>
      ))}
      {children}
    </article>
  );
}
