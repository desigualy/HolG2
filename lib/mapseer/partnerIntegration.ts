export interface PartnerConfig {
  id: string;
  baseUrl: string;
  apiKey?: string;
}

export function buildPartnerUrl(
  partner: PartnerConfig,
  path: string,
  params: Record<string, string | number | boolean> = {},
): string {
  const url = new URL(path.replace(/^\//, ''), partner.baseUrl.endsWith('/')
    ? partner.baseUrl
    : partner.baseUrl + '/');
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, String(value));
  });
  if (partner.apiKey) {
    url.searchParams.set('api_key', partner.apiKey);
  }
  return url.toString();
}
