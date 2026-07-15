export type WebDavCredentials = {
  /** e.g. https://my-nas.example.com:5006 (no trailing slash needed) */
  baseUrl: string;
  username: string;
  password: string;
};

export type WebDavResource = {
  /** Server-relative path, always starting with "/" and without a trailing slash. */
  path: string;
  isDirectory: boolean;
  size: number;
  lastModified: Date | null;
  etag?: string;
};

export type WebDavUploadResult = {
  etag?: string;
};
