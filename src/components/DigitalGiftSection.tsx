import { useState } from 'react';
import { Check, Copy, Gift, Package } from 'lucide-react';
import type { EventConfig } from '../types/event';
import type { ResolvedThemeTokens } from '../utils/theme';
import { getStaggerDelay } from '../utils/motion';
import { DesktopSideOrnaments } from './FestiveOrnaments';
import { MotionReveal } from './MotionReveal';

interface DigitalGiftSectionProps {
  event: EventConfig;
  theme: ResolvedThemeTokens;
  showOrnaments: boolean;
}

export function DigitalGiftSection({
  event,
  theme,
  showOrnaments,
}: DigitalGiftSectionProps) {
  const gift = event.digitalGift;
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!gift) return null;
  const hasAccounts = gift.accounts.length > 0;
  const hasPhysical = Boolean(gift.physicalGiftAddress || gift.physicalGiftRecipient);

  if (!hasAccounts && !hasPhysical) {
    return null;
  }

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard blocked in unsupported context
    }
  };

  return (
    <section
      id="kado"
      className="relative scroll-mt-20 overflow-hidden border-b"
      style={{
        backgroundColor: 'var(--t-surface-alt)',
        borderColor: 'var(--t-border)',
      }}
    >
      {showOrnaments ? (
        <DesktopSideOrnaments
          ornamentStyle={theme.config.ornamentStyle}
          intensity={theme.config.ornamentIntensity}
          isDarkBackground={theme.isDarkBackground}
          placement="rsvp"
        />
      ) : null}

      <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16 md:px-12 lg:py-20">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t-accent)' }}>
            Tanda Kasih &amp; Kado Online
          </p>
          <h2
            className="mt-2 font-serif text-2xl font-semibold sm:text-3xl md:text-4xl"
            style={{ color: 'var(--t-heading)' }}
          >
            Amplop Digital
          </h2>
          {gift.introText ? (
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed" style={{ color: 'var(--t-muted)' }}>
              {gift.introText}
            </p>
          ) : null}
        </div>

        {hasAccounts ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {gift.accounts.map((acc, idx) => {
              const isCopied = copiedId === acc.id;
              return (
                <MotionReveal
                  key={acc.id}
                  animationMode={theme.animationMode}
                  variant="fadeUp"
                  delay={getStaggerDelay(idx, theme.animationMode)}
                  className="theme-surface-card theme-classic-frame flex flex-col justify-between border p-5 sm:p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase"
                        style={{ color: 'var(--t-accent)' }}
                      >
                        <Gift className="h-3.5 w-3.5" />
                        <span>{acc.bankOrWallet}</span>
                      </span>
                    </div>
                    <p
                      className="mt-3 font-mono text-xl font-semibold tracking-wide break-all sm:text-2xl"
                      style={{ color: 'var(--t-heading)' }}
                    >
                      {acc.accountNumber}
                    </p>
                    {acc.accountHolder ? (
                      <p className="mt-1 text-sm" style={{ color: 'var(--t-text)' }}>
                        {acc.accountHolder}
                      </p>
                    ) : null}
                    {acc.qrImageUrl ? (
                      <div className="mt-4 overflow-hidden border p-2" style={{ borderColor: 'var(--t-border)' }}>
                        <img
                          src={acc.qrImageUrl}
                          alt={`QRIS ${acc.bankOrWallet}`}
                          className="mx-auto max-h-48 w-auto object-contain"
                        />
                      </div>
                    ) : null}
                  </div>

                  {acc.accountNumber ? (
                    <button
                      type="button"
                      onClick={() => {
                        void handleCopy(acc.id, acc.accountNumber);
                      }}
                      className="motion-btn mt-5 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 px-4 py-2 text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--t-primary)',
                        color: 'var(--t-on-primary)',
                      }}
                    >
                      {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      <span>{isCopied ? 'Nomor Rekening Tersalin' : 'Salin No. Rekening'}</span>
                    </button>
                  ) : null}
                </MotionReveal>
              );
            })}
          </div>
        ) : null}

        {hasPhysical ? (
          <div className="theme-surface-card mt-6 border p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p
                  className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase"
                  style={{ color: 'var(--t-accent)' }}
                >
                  <Package className="h-3.5 w-3.5" />
                  <span>Alamat Pengiriman Kado Fisik</span>
                </p>
                {gift.physicalGiftRecipient ? (
                  <p className="mt-2 text-sm font-semibold" style={{ color: 'var(--t-heading)' }}>
                    Penerima: {gift.physicalGiftRecipient}
                  </p>
                ) : null}
                {gift.physicalGiftAddress ? (
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--t-text)' }}>
                    {gift.physicalGiftAddress}
                  </p>
                ) : null}
              </div>

              {gift.physicalGiftAddress ? (
                <button
                  type="button"
                  onClick={() => {
                    void handleCopy(
                      'physical-address',
                      `${gift.physicalGiftRecipient ? `${gift.physicalGiftRecipient} — ` : ''}${gift.physicalGiftAddress}`
                    );
                  }}
                  className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 border px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-85"
                  style={{
                    borderColor: 'var(--t-border)',
                    color: 'var(--t-heading)',
                  }}
                >
                  {copiedId === 'physical-address' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>{copiedId === 'physical-address' ? 'Alamat Tersalin' : 'Salin Alamat'}</span>
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
