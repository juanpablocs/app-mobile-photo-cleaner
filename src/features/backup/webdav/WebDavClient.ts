import { encode as base64Encode } from 'base-64';

import { WebDavError } from './WebDavError';
import { WebDavCredentials, WebDavResource, WebDavUploadResult } from './WebDavClient.types';
import { parseMultistatus } from './xml/multistatus';

const PROPFIND_BODY = `<?xml version="1.0" encoding="utf-8" ?>
<D:propfind xmlns:D="DAV:">
  <D:prop>
    <D:resourcetype/>
    <D:getcontentlength/>
    <D:getlastmodified/>
    <D:getetag/>
  </D:prop>
</D:propfind>`;

/**
 * Thin WebDAV protocol client (PROPFIND/MKCOL/PUT/GET/DELETE) for Synology's WebDAV
 * server package. This is the protocol layer only — the future background-upload engine
 * (native URLSession) will drive the same requests for large transfers.
 */
export class WebDavClient {
  constructor(
    private readonly credentials: WebDavCredentials,
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  /** Creates a collection at `path`. Idempotent: an already-existing collection is not an error. */
  async ensureDirectory(path: string): Promise<void> {
    const response = await this.request('MKCOL', path);
    if (response.status === 201 || response.status === 405) {
      return;
    }
    throw await WebDavError.fromResponse(response, path);
  }

  /** Lists the immediate children of a collection (PROPFIND, Depth: 1). */
  async list(path: string): Promise<WebDavResource[]> {
    const response = await this.request('PROPFIND', path, {
      headers: { Depth: '1', 'Content-Type': 'application/xml; charset=utf-8' },
      body: PROPFIND_BODY,
    });
    if (response.status !== 207) {
      throw await WebDavError.fromResponse(response, path);
    }

    const xml = await response.text();
    const selfPath = normalizePath(path);
    return parseMultistatus(xml)
      .filter((entry) => entry.path !== selfPath)
      .map((entry) => ({
        path: entry.path,
        isDirectory: entry.isDirectory,
        size: entry.size,
        lastModified: entry.lastModified,
        etag: entry.etag,
      }));
  }

  /** Whether a resource exists at `path` (PROPFIND, Depth: 0). */
  async exists(path: string): Promise<boolean> {
    const response = await this.request('PROPFIND', path, {
      headers: { Depth: '0', 'Content-Type': 'application/xml; charset=utf-8' },
      body: PROPFIND_BODY,
    });
    if (response.status === 207) return true;
    if (response.status === 404) return false;
    throw await WebDavError.fromResponse(response, path);
  }

  /** Uploads `data` to `path`, overwriting any existing resource there. */
  async upload(
    path: string,
    data: Uint8Array | Blob | string,
    opts: { contentType?: string } = {}
  ): Promise<WebDavUploadResult> {
    const headers: Record<string, string> = {};
    if (opts.contentType) headers['Content-Type'] = opts.contentType;

    const response = await this.request('PUT', path, {
      headers,
      body: data as BodyInit,
    });
    if (response.status !== 201 && response.status !== 204) {
      throw await WebDavError.fromResponse(response, path);
    }
    return { etag: response.headers.get('etag') ?? undefined };
  }

  /** Downloads the raw bytes of the resource at `path`. */
  async download(path: string): Promise<ArrayBuffer> {
    const response = await this.request('GET', path);
    if (response.status !== 200) {
      throw await WebDavError.fromResponse(response, path);
    }
    return response.arrayBuffer();
  }

  /** Deletes the resource at `path`. A missing resource is not treated as an error. */
  async delete(path: string): Promise<void> {
    const response = await this.request('DELETE', path);
    if (response.status !== 204 && response.status !== 200 && response.status !== 404) {
      throw await WebDavError.fromResponse(response, path);
    }
  }

  private async request(method: string, path: string, init: RequestInit = {}): Promise<Response> {
    const headers = new Headers(init.headers);
    headers.set(
      'Authorization',
      `Basic ${base64Encode(`${this.credentials.username}:${this.credentials.password}`)}`
    );
    return this.fetchImpl(this.resolveUrl(path), { ...init, method, headers });
  }

  private resolveUrl(path: string): string {
    const base = this.credentials.baseUrl.replace(/\/+$/, '');
    const encodedPath = normalizePath(path)
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/');
    return `${base}${encodedPath}`;
  }
}

function normalizePath(path: string): string {
  const withLeadingSlash = path.startsWith('/') ? path : `/${path}`;
  return withLeadingSlash.length > 1 ? withLeadingSlash.replace(/\/+$/, '') : withLeadingSlash;
}
