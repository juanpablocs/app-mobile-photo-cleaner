import { v2 as webdav } from 'webdav-server';

export type TestWebDavServer = {
  baseUrl: string;
  validCredentials: { username: string; password: string };
  stop: () => Promise<void>;
};

/** Starts a real WebDAV server (in-memory filesystem) on an ephemeral port for integration tests. */
export async function startTestWebDavServer(): Promise<TestWebDavServer> {
  const username = 'testuser';
  const password = 'testpass';

  const userManager = new webdav.SimpleUserManager();
  userManager.addUser(username, password, false);

  const server = new webdav.WebDAVServer({
    httpAuthentication: new webdav.HTTPBasicAuthentication(userManager, 'app-cleaner-tests'),
    rootFileSystem: new webdav.VirtualFileSystem(),
  });

  const httpServer = await server.startAsync(0);
  const address = httpServer.address();
  if (address === null || typeof address === 'string') {
    throw new Error('Failed to determine the test WebDAV server port');
  }

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    validCredentials: { username, password },
    stop: () => server.stopAsync(),
  };
}
