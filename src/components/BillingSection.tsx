import React, { useState } from 'react';
import { CreditCard, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePlan } from '@/hooks/usePlan';
import { useToast } from '@/hooks/use-toast';
import { formatLimit, planById } from '@/lib/plans';
import { cn } from '@/lib/utils';

/** Settings: current plan, upgrade, and the Paddle billing portal. */
const BillingSection: React.FC = () => {
  const { plan, limit, signedIn, hasBilling, renewsAt, endsAt, status, setPlansOpen, setSignInOpen, openBillingPortal } = usePlan();
  const { toast } = useToast();
  const [opening, setOpening] = useState(false);
  const paid = plan !== 'free';
  const date = (s?: string | null) => (s ? new Date(s).toLocaleDateString() : null);

  const manage = async () => {
    setOpening(true);
    try {
      await openBillingPortal();
    } catch (e) {
      toast({ title: e instanceof Error ? e.message : 'Could not open billing', variant: 'destructive' });
      setOpening(false);
    }
  };

  return (
    <section className="space-y-3">
      <h3 className="text-xs font-medium text-muted-foreground">Plan</h3>
      <div className={cn('rounded-xl border p-3 space-y-3', paid ? 'border-primary/40 bg-primary/5' : 'border-border')}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-semibold">{planById(plan).name}</div>
            <div className="text-xs text-muted-foreground">
              Files up to {formatLimit(limit)}
              {status === 'past_due' && ' · payment failed, update your card'}
              {renewsAt && status !== 'past_due' && ` · renews ${date(renewsAt)}`}
              {endsAt && ` · ends ${date(endsAt)}`}
            </div>
          </div>
          {plan !== 'pro' && (
            <Button size="sm" className="gap-1.5 shrink-0" onClick={() => setPlansOpen(true)}>
              <Sparkles className="w-3.5 h-3.5" />
              Upgrade
            </Button>
          )}
        </div>
        {hasBilling ? (
          <Button variant="outline" size="sm" className="w-full gap-2" onClick={manage} disabled={opening}>
            {opening ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
            Manage billing
          </Button>
        ) : (
          !signedIn && (
            <button type="button" onClick={() => setSignInOpen(true)} className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4">
              Already subscribed? Sign in with the same email.
            </button>
          )
        )}
      </div>
    </section>
  );
};

export default BillingSection;
