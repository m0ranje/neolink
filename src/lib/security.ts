export const blockedDomains = [
  'doubleclick.net',
  'googlesyndication.com',
  'googleadservices.com',
  'adservice.google.com',
  'adnxs.com',
  'adsystem.com',
  'adsafeprotected.com',
  'amazon-adsystem.com',
  'taboola.com',
  'outbrain.com',
  'criteo.com',
  'scorecardresearch.com',
  'quantserve.com',
  'zedo.com',
  'moatads.com',
  'rubiconproject.com',
  'pubmatic.com',
  'openx.net',
  'yieldmo.com',
  'yieldmanager.com',
  'media.net',
  'adform.net',
  'smartadserver.com',
  'exoclick.com',
  'popads.net',
  'propellerads.com',
  'trafficjunky.net',
  'mgid.com',
  'sharethrough.com',
  'trackingclick.net',
  'hotjar.com',
  'mixpanel.com',
  'segment.com',
  'amplitude.com',
  'facebook.net',
  'facebook.com/tr',
  'analytics.google.com',
  'google-analytics.com',
];

const suspiciousFragments = [
  'adserver',
  'ads.',
  '/ads/',
  'banner',
  'clicktrack',
  'popunder',
  'popup',
  'redirector',
  'tracker',
  'tracking',
  'utm_campaign=ad',
];

export type UrlSafetyResult = {
  ok: boolean;
  reason?: string;
  normalizedUrl?: string;
};

export function normalizeHttpUrl(value: string): UrlSafetyResult {
  const trimmed = value.trim();

  if (!trimmed) {
    return { ok: false, reason: 'Введите ссылку.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, reason: 'Ссылка должна быть полным URL.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, reason: 'Ссылка должна начинаться с http:// или https://.' };
  }

  return { ok: true, normalizedUrl: parsed.toString() };
}

export function inspectUrl(value: string): UrlSafetyResult {
  const normalized = normalizeHttpUrl(value);
  if (!normalized.ok || !normalized.normalizedUrl) return normalized;

  const parsed = new URL(normalized.normalizedUrl);
  const host = parsed.hostname.toLowerCase();
  const full = normalized.normalizedUrl.toLowerCase();
  const blockedDomain = blockedDomains.find((domain) => host === domain || host.endsWith(`.${domain}`) || full.includes(domain));

  if (blockedDomain) {
    return {
      ok: false,
      reason: `Домен ${blockedDomain} заблокирован безопасным режимом NeoLink.`,
      normalizedUrl: normalized.normalizedUrl,
    };
  }

  const suspiciousFragment = suspiciousFragments.find((fragment) => full.includes(fragment));
  if (suspiciousFragment) {
    return {
      ok: false,
      reason: 'Ссылка похожа на рекламный или трекинговый переход.',
      normalizedUrl: normalized.normalizedUrl,
    };
  }

  return normalized;
}
