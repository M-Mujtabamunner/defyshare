import { Link, useLocation } from 'react-router-dom';
import { SeoHead } from '@/components/SeoHead';
import { DOCS } from '@/content/info';

const InfoPage = () => {
  const { pathname } = useLocation();
  const doc = DOCS[pathname] ?? DOCS['/about'];
  return (
    <div className="min-h-screen bg-background">
      <SeoHead title={`${doc.title} — DefyShare`} description={doc.description} canonical={`https://defyshare.app${pathname}`} />
      <article className="max-w-2xl mx-auto px-4 py-12 space-y-8">
        <Link to="/" className="text-sm text-primary hover:underline">← Back to DefyShare</Link>
        <header>
          <h1 className="text-3xl font-bold tracking-tight">{doc.title}</h1>
          <p className="mt-2 text-muted-foreground">{doc.description}</p>
        </header>
        {doc.sections.map((s) => (
          <section key={s.h} className="space-y-2">
            <h2 className="text-xl font-semibold">{s.h}</h2>
            {s.p.map((t, i) => <p key={i} className="text-muted-foreground leading-relaxed">{t}</p>)}
          </section>
        ))}
      </article>
    </div>
  );
};

export default InfoPage;
