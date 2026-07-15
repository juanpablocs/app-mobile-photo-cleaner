/// <reference types="jest" />

import { WebDavClient } from '../../src/features/backup/webdav/WebDavClient';
import { WebDavError } from '../../src/features/backup/webdav/WebDavError';
import { startTestWebDavServer, TestWebDavServer } from './testServer';

describe('WebDavClient', () => {
  let server: TestWebDavServer;
  let client: WebDavClient;

  beforeAll(async () => {
    server = await startTestWebDavServer();
    client = new WebDavClient({
      baseUrl: server.baseUrl,
      username: server.validCredentials.username,
      password: server.validCredentials.password,
    });
  });

  afterAll(async () => {
    await server.stop();
  });

  it('creates a collection and is idempotent on a second call', async () => {
    await client.ensureDirectory('/PhotoCleaner');
    await expect(client.ensureDirectory('/PhotoCleaner')).resolves.toBeUndefined();

    expect(await client.exists('/PhotoCleaner')).toBe(true);
  });

  it('uploads a file and reflects it (with correct size) in a directory listing', async () => {
    await client.ensureDirectory('/uploads-and-list');
    const payload = new TextEncoder().encode('hello webdav');

    await client.upload('/uploads-and-list/note.txt', payload, { contentType: 'text/plain' });

    const entries = await client.list('/uploads-and-list');
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      path: '/uploads-and-list/note.txt',
      isDirectory: false,
      size: payload.byteLength,
    });
  });

  it('round-trips file bytes through upload + download', async () => {
    await client.ensureDirectory('/roundtrip');
    const original = new TextEncoder().encode('the quick brown fox jumps over the lazy dog');

    await client.upload('/roundtrip/fox.txt', original);
    const downloaded = await client.download('/roundtrip/fox.txt');

    expect(new Uint8Array(downloaded)).toEqual(original);
  });

  it('deletes a resource, after which exists() reports false', async () => {
    await client.ensureDirectory('/deletion');
    await client.upload('/deletion/temp.txt', new TextEncoder().encode('temp'));

    expect(await client.exists('/deletion/temp.txt')).toBe(true);
    await client.delete('/deletion/temp.txt');
    expect(await client.exists('/deletion/temp.txt')).toBe(false);
  });

  it('distinguishes files from directories in a nested listing', async () => {
    await client.ensureDirectory('/PhotoCleaner/Backups');
    await client.ensureDirectory('/PhotoCleaner/Backups/album-123');
    await client.upload(
      '/PhotoCleaner/Backups/album-123/photo.jpg',
      new TextEncoder().encode('fake-jpeg-bytes')
    );

    const entries = await client.list('/PhotoCleaner/Backups');
    const albumEntry = entries.find((e) => e.path === '/PhotoCleaner/Backups/album-123');
    expect(albumEntry?.isDirectory).toBe(true);

    const nestedEntries = await client.list('/PhotoCleaner/Backups/album-123');
    const photoEntry = nestedEntries.find((e) => e.path === '/PhotoCleaner/Backups/album-123/photo.jpg');
    expect(photoEntry?.isDirectory).toBe(false);
  });

  it('rejects with a typed 401 WebDavError on invalid credentials', async () => {
    const badClient = new WebDavClient({
      baseUrl: server.baseUrl,
      username: 'wrong-user',
      password: 'wrong-password',
    });

    await expect(badClient.exists('/PhotoCleaner')).rejects.toMatchObject({
      name: 'WebDavError',
      status: 401,
    });
    await expect(badClient.exists('/PhotoCleaner')).rejects.toBeInstanceOf(WebDavError);
  });

  it('rejects with a typed error when uploading under a non-existent parent collection', async () => {
    await expect(
      client.upload('/no-such-parent-dir/file.txt', new TextEncoder().encode('data'))
    ).rejects.toBeInstanceOf(WebDavError);
  });
});
