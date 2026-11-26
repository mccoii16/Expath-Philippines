export interface MarketingAttribution {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  landingPage: string;
  submissionPage: string;
  referringUrl: string;
  leadSource: string;
}

const SESSION_KEY = 'expath_visit_attribution_v1';

function clip(value: string | null | undefined, maxLen: number): string {
  if (!value) return '';
  return value.trim().slice(0, maxLen);
}

export function deriveLeadSource(input: {
  utmSource?: string;
  utmMedium?: string;
  referringUrl?: string;
}): string {
  const src = (input.utmSource || '').trim().toLowerCase();
  const med = (input.utmMedium || '').trim().toLowerCase();
  const ref = (input.referringUrl || '').trim().toLowerCase();

  if (src) {
    if (src.includes('google') && (med.includes('cpc') || med.includes('ppc') || med.includes('paid'))) {
      return 'Google Ads';
    }
    if (src.includes('facebook') || src.includes('fb') || src.includes('instagram') || src.includes('meta')) {
      return 'Facebook / Meta';
    }
    if (src.includes('google')) return 'Google';
    if (src.includes('youtube')) return 'YouTube';
    if (src.includes('linkedin')) return 'LinkedIn';
    if (src.includes('email') || med.includes('email')) return 'Email Campaign';
    return input.utmSource!.trim().slice(0, 60);
  }

  if (ref) {
    if (ref.includes('google.')) return 'Organic Search';
    if (ref.includes('bing.') || ref.includes('duckduckgo.') || ref.includes('yahoo.')) {
      return 'Organic Search';
    }
    if (ref.includes('facebook.') || ref.includes('fb.com') || ref.includes('instagram.')) {
      return 'Facebook / Meta';
    }
    try {
      const host = new URL(ref).hostname.replace(/^www\./, '');
      if (host && !host.includes('expathph.com') && !host.includes('localhost')) {
        return `Referral (${host.slice(0, 48)})`;
      }
    } catch {
      // Ignore invalid referrer URLs
    }
  }

  return 'Direct Website';
}

export function parseAttributionFromUrl(
  search: string,
  pathname: string,
  referrer: string
): MarketingAttribution {
  const params = new URLSearchParams(search);
  const utmSource = clip(params.get('utm_source'), 120);
  const utmMedium = clip(params.get('utm_medium'), 120);
  const utmCampaign = clip(params.get('utm_campaign'), 120);
  const utmContent = clip(params.get('utm_content'), 120);
  const utmTerm = clip(params.get('utm_term'), 120);
  const landingPage = clip(pathname || '/', 200);
  const referringUrl = clip(referrer, 500);

  return {
    utmSource,
    utmMedium,
    utmCampaign,
    utmContent,
    utmTerm,
    landingPage,
    submissionPage: landingPage,
    referringUrl,
    leadSource: deriveLeadSource({ utmSource, utmMedium, referringUrl }),
  };
}

/**
 * Captures initial visit attribution once per browser session (sessionStorage only;
 * no cross-site tracking cookies or invasive fingerprinting).
 */
export function captureSessionAttribution(): MarketingAttribution | null {
  if (typeof window === 'undefined') return null;

  const current = parseAttributionFromUrl(
    window.location.search,
    window.location.pathname,
    document.referrer || ''
  );

  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(current));
      return current;
    }

    const stored = JSON.parse(raw) as MarketingAttribution;
    const hasNewUtm = Boolean(
      current.utmSource || current.utmMedium || current.utmCampaign
    );

    const merged: MarketingAttribution = {
      utmSource: hasNewUtm ? current.utmSource : stored.utmSource || '',
      utmMedium: hasNewUtm ? current.utmMedium : stored.utmMedium || '',
      utmCampaign: hasNewUtm ? current.utmCampaign : stored.utmCampaign || '',
      utmContent: hasNewUtm ? current.utmContent : stored.utmContent || '',
      utmTerm: hasNewUtm ? current.utmTerm : stored.utmTerm || '',
      landingPage: stored.landingPage || current.landingPage,
      submissionPage: clip(window.location.pathname, 200),
      referringUrl: stored.referringUrl || current.referringUrl,
      leadSource: hasNewUtm
        ? current.leadSource
        : stored.leadSource || current.leadSource,
    };

    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return current;
  }
}

export function getCurrentSubmissionAttribution(): MarketingAttribution {
  const captured = captureSessionAttribution();
  if (captured) {
    return {
      ...captured,
      submissionPage:
        typeof window !== 'undefined'
          ? clip(window.location.pathname, 200)
          : captured.submissionPage,
    };
  }
  return {
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    utmContent: '',
    utmTerm: '',
    landingPage: '/',
    submissionPage: '/',
    referringUrl: '',
    leadSource: 'Direct Website',
  };
}
