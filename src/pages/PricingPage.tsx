import React from 'react';
import { SeoHead } from '@/components/SeoHead';
import { PlanCards } from '@/components/PlanCards';
import SignInDialog from '@/components/SignInDialog';
import { PRICING_FAQ, PRICING_NOTE } from '@/content/pricing';

/** Public pricing page: Free, Plus and Pro, with checkout through Paddle. */
const PricingPage: React.FC = () => (
  <div className="min-h-screen bg-background">
    <SeoHead
      title="Pricing — DefyShare Free, Plus and Pro"
      description="DefyShare is free for files up to 30 MB. Plus ($2.99/month) sends files up to 500 MB and Pro ($4.99/month) up to 3 GB. Cancel anytime."
      canonical="https://defyshare.app/pricing"
    />
    <main className="max-w-5xl mx-auto px-4 py-12">
      <a href="/" className="text-sm text-primary hover:underline">← Back to DefyShare</a>
      <header className="mt-6 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight">Pricing</h1>
        <p className="mt-2 text-muted-foreground">
          DefyShare is free for everyday files. Pick a paid plan only if you need to send bigger files. Every plan includes text and link sharing, folders and any file type.
        </p>
      </header>

      <div className="mt-10">
        <PlanCards />
      </div>
      <p className="mt-6 text-sm text-muted-foreground max-w-3xl">{PRICING_NOTE}</p>

      <section className="mt-14 max-w-3xl">
        <h2 className="text-xl font-semibold">Questions</h2>
        <dl className="mt-4 divide-y divide-border">
          {PRICING_FAQ.map(({ q, a }) => (
            <div key={q} className="py-4">
              <dt className="font-medium">{q}</dt>
              <dd className="mt-1 text-muted-foreground leading-relaxed">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="mt-16 pt-6 border-t border-border flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <a href="/" className="hover:text-foreground">Open DefyShare</a>
        <a href="/guides" className="hover:text-foreground">Guides</a>
        <a href="/about" className="hover:text-foreground">About</a>
        <a href="/terms" className="hover:text-foreground">Terms</a>
        <a href="/privacy" className="hover:text-foreground">Privacy</a>
        <a href="/refund" className="hover:text-foreground">Refunds</a>
        <a href="/contact" className="hover:text-foreground">Contact</a>
      </footer>
    </main>
    <SignInDialog />
  </div>
);

export default PricingPage;
