export class WebDavError extends Error {
  readonly status: number;
  readonly path: string;
  readonly bodySnippet?: string;

  constructor(message: string, options: { status: number; path: string; bodySnippet?: string }) {
    super(message);
    this.name = 'WebDavError';
    this.status = options.status;
    this.path = options.path;
    this.bodySnippet = options.bodySnippet;
  }

  static async fromResponse(response: Response, path: string): Promise<WebDavError> {
    let bodySnippet: string | undefined;
    try {
      bodySnippet = (await response.text()).slice(0, 500);
    } catch {
      // Body already consumed or unreadable — proceed without it.
    }
    return new WebDavError(`WebDAV request to "${path}" failed with status ${response.status}`, {
      status: response.status,
      path,
      bodySnippet,
    });
  }
}
