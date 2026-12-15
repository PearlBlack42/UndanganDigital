import { useEffect, useState, type CSSProperties } from 'react';
import type { CompanyLogoDisplayMode } from '../types/event';
import { isSafeImageUrl, normalizeCompanyLogoHeight } from '../utils/eventConfig';

interface CompanyBrandProps {
  companyName: string;
  companyLogoUrl?: string;
  displayMode?: CompanyLogoDisplayMode;
  logoHeight?: number;
  variant?: 'navbar' | 'gate' | 'footer';
  textClassName?: string;
  textStyle?: CSSProperties;
}

/**
 * Renders the company identity consistently across Navbar, Opening Gate, and Footer,
 * respecting the configured display mode (logo_only, logo_and_text, text_only)
 * with graceful text fallback if no logo is uploaded or the image fails to load.
 */
export function CompanyBrand({
  companyName,
  companyLogoUrl,
  displayMode = 'logo_only',
  logoHeight,
  variant = 'navbar',
  textClassName = '',
  textStyle,
}: CompanyBrandProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [companyLogoUrl]);

  const cleanLogoUrl = isSafeImageUrl(companyLogoUrl) ? companyLogoUrl.trim() : '';
  const hasUsableLogo = Boolean(cleanLogoUrl) && !logoFailed;
  const effectiveMode: CompanyLogoDisplayMode = hasUsableLogo ? displayMode : 'text_only';
  const resolvedHeight = normalizeCompanyLogoHeight(logoHeight);

  const maxLogoWidthClass =
    variant === 'navbar'
      ? effectiveMode === 'logo_and_text'
        ? 'max-w-[96px] sm:max-w-[140px]'
        : 'max-w-[175px] sm:max-w-[260px]'
      : variant === 'gate'
        ? effectiveMode === 'logo_and_text'
          ? 'max-w-[110px] sm:max-w-[150px]'
          : 'max-w-[200px] sm:max-w-[280px]'
        : 'max-w-[220px] sm:max-w-[300px]';

  if (effectiveMode === 'text_only') {
    return (
      <span className={textClassName} style={textStyle}>
        {companyName}
      </span>
    );
  }

  if (effectiveMode === 'logo_only') {
    return (
      <img
        src={cleanLogoUrl}
        alt={companyName}
        referrerPolicy="no-referrer"
        onError={() => setLogoFailed(true)}
        style={{ height: `${resolvedHeight}px` }}
        className={`block w-auto shrink-0 object-contain ${maxLogoWidthClass}`}
      />
    );
  }

  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      <img
        src={cleanLogoUrl}
        alt={companyName}
        referrerPolicy="no-referrer"
        onError={() => setLogoFailed(true)}
        style={{ height: `${resolvedHeight}px` }}
        className={`block w-auto shrink-0 object-contain ${maxLogoWidthClass}`}
      />
      <span className={textClassName} style={textStyle}>
        {companyName}
      </span>
    </span>
  );
}
