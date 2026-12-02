import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { SeoHead } from '@/components/SeoHead';
import { GUIDES, getGuide, type Block } from '@/content/guides';
import NotFound from '@/pages/NotFound';

const SITE = 'https://defyshare.app';

/** Inline markup used in guides: **bold** and [label](/path). */
const Inline: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
      const bold = part.match(/^\*\*(.+)\*\*$/);
      if (bold) return <strong key={i} className="text-foreground font-semibold">{bold[1]}</strong>;
      const link = part.match(/^\[(.+)\]\((.+)\)$/);
      if (link) {
        return (
          <a key={i} href={link[2]} className="text-primary underline underline-offset-4">
            {link[1]}
          </a>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    })}
  </>
);

const BlockView: React.FC<{ block: Block }> = ({ block }) => {
  if (typeof block === 'string') return <p><Inline text={block} /></p>;
  if ('ul' in block) return <ul className="list-disc ps-6 space-y-1.5">{block.ul.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ul>;
  if ('ol' in block) return <ol className="list-decimal ps-6 space-y-1.5">{block.ol.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ol>;
  return (
    <p className="rounded-xl border border-border bg-muted/40 px-4 py-3">
      <strong className="text-foreground">Tip: </strong>
      <Inline text={block.tip} />
    </p>
  );
};

const fmtDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

const Footer = () => (
  <footer className="mt-16 pt-6 border-t border-border flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
    <a href="/" className="hover:text-foreground">Open DefyShare</a>
    <Link to="/guides" className="hover:text-foreground">Guides</Link>
    <a href="/pricing" className="hover:text-foreground">Pricing</a>
    <a href="/about" className="hover:text-foreground">About</a>
    <a href="/privacy" className="hover:text-foreground">Privacy</a>
    <a href="/terms" className="hover:text-foreground">Terms</a>
    <a href="/refund" className="hover:text-foreground">Refunds</a>
    <a href="/contact" className="hover:text-foreground">Contact</a>
  </footer>
);

export const GuidesIndex: React.FC = () => (
  <div className="min-h-screen bg-background">
    <SeoHead
      title="DefyShare Guides — Moving Files Between Your Devices"
      description="Practical, tested guides for moving photos, videos, documents and text between iPhone, Android, Windows, Mac and Linux."
      canonical={`${SITE}/guides`}
    />
    <main className="max-w-3xl mx-auto px-4 py-12">
      <a href="/" className="text-sm text-primary hover:underline">← Back to DefyShare</a>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">Guides</h1>
      <p className="mt-2 text-muted-foreground">
        Practical help for moving files, photos and text between your own phones, tablets and computers — including options that are not DefyShare.
      </p>
      <ul className="mt-8 divide-y divide-border">
        {GUIDES.map((g) => (
          <li key={g.slug} className="py-5">
            <Link to={`/guides/${g.slug}`} className="text-lg font-semibold hover:text-primary">{g.title}</Link>
            <p className="mt-1 text-sm text-muted-foreground">{g.description}</p>
            <p className="mt-1 text-xs text-muted-foreground">Updated {fmtDate(g.updated)} · {g.readMinutes} min read</p>
          </li>
        ))}
      </ul>
      <Footer />
    </main>
  </div>
);

export const GuideArticle: React.FC = () => {
  const { slug = '' } = useParams();
  const g = getGuide(slug);
  if (!g) return <NotFound />;
  const others = GUIDES.filter((x) => x.slug !== g.slug).slice(0, 4);
  return (
    <div className="min-h-screen bg-background">
      <SeoHead title={`${g.title} | DefyShare`} description={g.description} canonical={`${SITE}/guides/${g.slug}`} />
      <main className="max-w-2xl mx-auto px-4 py-12">
        <Link to="/guides" className="text-sm text-primary hover:underline">← All guides</Link>
        <article className="mt-6">
          <h1 className="text-3xl font-bold tracking-tight leading-tight">{g.title}</h1>
          <p className="mt-2 text-xs text-muted-foreground">
            By the DefyShare team · Updated {fmtDate(g.updated)} · {g.readMinutes} min read
          </p>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed">{g.intro}</p>
          {g.sections.map((s) => (
            <section key={s.h} className="mt-8 space-y-3 text-muted-foreground leading-relaxed">
              <h2 className="text-xl font-semibold text-foreground">{s.h}</h2>
              {s.blocks.map((b, i) => <BlockView key={i} block={b} />)}
            </section>
          ))}
        </article>
        <aside className="mt-12">
          <h2 className="text-sm font-medium text-muted-foreground">More guides</h2>
          <ul className="mt-3 space-y-2">
            {others.map((o) => (
              <li key={o.slug}><Link to={`/guides/${o.slug}`} className="hover:text-primary">{o.title}</Link></li>
            ))}
          </ul>
        </aside>
        <Footer />
      </main>
    </div>
  );
};
