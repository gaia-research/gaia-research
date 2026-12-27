export const MAX_RATE: number;
export const DEFAULT_RATE: number;
export function sitemapPages(xml: string, origin: string): string[];
export function checkSite(
  address: string,
  options?: { rate?: number; timeout?: number; log?: (line: string) => void },
): Promise<{ checked: number; failures: { url: string; problem: string }[] }>;
