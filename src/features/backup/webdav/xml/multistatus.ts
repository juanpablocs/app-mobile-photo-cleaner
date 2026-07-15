import { XMLParser } from 'fast-xml-parser';

export type MultistatusEntry = {
  /** Server-relative path, decoded, without a trailing slash (except root "/"). */
  path: string;
  isDirectory: boolean;
  size: number;
  lastModified: Date | null;
  etag?: string;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  // WebDAV servers prefix every element with a namespace ("D:", "d:", "lp1:", ...);
  // stripping it lets us match tag names like "response"/"prop" regardless of server.
  removeNSPrefix: true,
  isArray: (name) => name === 'response' || name === 'propstat',
});

/** Parses a PROPFIND `multistatus` response body into a flat list of resources. */
export function parseMultistatus(xml: string): MultistatusEntry[] {
  const parsed = parser.parse(xml);
  const multistatus = parsed?.multistatus;
  if (!multistatus) return [];

  const responses = asArray(multistatus.response);
  return responses
    .map(parseResponse)
    .filter((entry): entry is MultistatusEntry => entry !== null);
}

function parseResponse(response: any): MultistatusEntry | null {
  const rawHref = response?.href;
  if (typeof rawHref !== 'string' || rawHref.length === 0) return null;

  const propstats = asArray(response.propstat);
  // Servers may send one propstat per status (e.g. 200 for known props, 404 for
  // unsupported ones); prefer the 200 block and fall back to whatever is present.
  const okPropstat = propstats.find((p) => parseStatusCode(p?.status) === 200) ?? propstats[0];
  if (!okPropstat) return null;

  const prop = okPropstat.prop ?? {};
  const isDirectory =
    typeof prop.resourcetype === 'object' &&
    prop.resourcetype !== null &&
    'collection' in prop.resourcetype;

  const size = Number(prop.getcontentlength ?? 0);
  const lastModifiedRaw = prop.getlastmodified;
  const lastModified =
    typeof lastModifiedRaw === 'string' && lastModifiedRaw.length > 0
      ? new Date(lastModifiedRaw)
      : null;
  const etag = prop.getetag != null ? String(prop.getetag) : undefined;

  return {
    path: normalizeHref(rawHref),
    isDirectory,
    size: Number.isFinite(size) ? size : 0,
    lastModified,
    etag,
  };
}

function normalizeHref(href: string): string {
  let path = href;
  // Some servers return an absolute URI (scheme + host) instead of an absolute path.
  try {
    const url = new URL(href);
    path = url.pathname;
  } catch {
    // Already a plain path — nothing to strip.
  }
  path = decodeURIComponent(path);
  if (!path.startsWith('/')) path = `/${path}`;
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

function parseStatusCode(status: unknown): number | null {
  if (typeof status !== 'string') return null;
  const match = status.match(/\s(\d{3})\s/);
  return match ? Number(match[1]) : null;
}

function asArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}
