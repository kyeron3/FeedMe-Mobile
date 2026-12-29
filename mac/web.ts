import { readFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, join, normalize } from 'node:path';
import type { Changes } from '../src/app/core/store/records.ts';
import { KEY_PATHS } from '../src/app/core/store/records.ts';
import { toText } from '../src/app/core/sync/address.ts';
import { checked, count } from '../src/app/core/sync/merge.ts';
import type { Diary } from './diary.ts';
import type { Notice, SyncService } from './service.ts';
import type { Settings } from './settings.ts';

const COOKIE = 'feedme_mobile';
const MAX_BODY = 64_000_000;

/** After a wrong password, so that trying them one by one leads nowhere. */
const WRONG_PASSWORD_MS = 700;

const TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export interface Parts {
  diary: Diary;
  settings: Settings;
  sync: SyncService;
  fingerprint: string;
  linkPort: number;
  /** The built app. */
  files: string;
}

/**
 * The Mac's own page, and what it needs from this program. Answers only this computer: the other
 * devices come in through the link, never through here.
 */
export class WebServer {
  private readonly parts: Parts;
  private readonly server: Server;
  private readonly listeners = new Set<ServerResponse>();
  private port = 0;

  constructor(parts: Parts) {
    this.parts = parts;
    this.server = createServer((request, response) => {
      this.answer(request, response).catch((error) => {
        const status = error instanceof HttpError ? error.status : 500;
        if (status === 500) console.error(error);
        if (!response.headersSent) json(response, status, { detail: error.message });
        else response.end();
      });
    });
  }

  listen(port: number): Promise<void> {
    this.port = port;
    return new Promise((resolve, reject) => {
      this.server.once('error', reject);
      this.server.listen(port, '127.0.0.1', resolve);
    });
  }

  close(): void {
    this.server.close();
    this.server.closeAllConnections();
  }

  /** To every open page. The one a change came from knows it already, and finds nothing new. */
  tell(notice: Notice): void {
    for (const page of this.listeners) page.write(`data: ${JSON.stringify(notice)}\n\n`);
  }

  private async answer(request: IncomingMessage, response: ServerResponse): Promise<void> {
    this.requireOwnPage(request);
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');

    if (pathname.startsWith('/api/')) await this.api(request, response, pathname.slice(5));
    else await this.file(pathname, response);
  }

  /**
   * Any website open in the browser can send requests to this address too. They are told apart
   * by the name they used and by where the browser says they come from.
   */
  private requireOwnPage({ headers, method }: IncomingMessage): void {
    const own = [`localhost:${this.port}`, `127.0.0.1:${this.port}`];
    if (!own.includes(headers.host ?? '')) throw new HttpError(403, 'Ismeretlen cím.');

    const changes = method !== 'GET' && method !== 'HEAD';
    if (changes && headers.origin !== `http://${headers.host}`)
      throw new HttpError(403, 'Ez a kérés másik oldalról jött.');
  }

  private async api(
    request: IncomingMessage,
    response: ServerResponse,
    path: string,
  ): Promise<void> {
    const { diary, settings, sync } = this.parts;
    const cookie = cookieOf(request);
    const signedIn = settings.isSignedIn(cookie);
    const route = `${request.method} ${path}`;

    switch (route) {
      case 'GET account':
        return json(response, 200, {
          exists: settings.username !== null,
          signedIn,
          username: signedIn ? settings.username : null,
        });

      case 'POST account': {
        if (settings.username !== null) throw new HttpError(409, 'Ezen a gépen már van fiók.');
        const { username, password } = await credentials(request);
        return signIn(response, await settings.createAccount(username, password));
      }

      case 'POST session': {
        const { username, password } = await credentials(request);
        const session = await settings.signIn(username, password);
        if (session) return signIn(response, session);

        await new Promise((resolve) => setTimeout(resolve, WRONG_PASSWORD_MS));
        throw new HttpError(401, 'Hibás felhasználónév vagy jelszó.');
      }
    }

    if (!signedIn) throw new HttpError(401, 'Be kell lépni.');

    switch (route) {
      case 'DELETE session':
        await settings.signOut(cookie!);
        response.setHeader('set-cookie', `${COOKIE}=; Path=/; Max-Age=0`);
        return json(response, 200, {});

      case 'GET records':
        return json(response, 200, diary.all());

      case 'POST records': {
        const changes: Changes = checkedOr400(await body(request));
        const news = await diary.take(changes);
        if (count(news) > 0) this.tell({ type: 'records', changes: news });
        return json(response, 200, {});
      }

      case 'GET events':
        response.writeHead(200, {
          'content-type': 'text/event-stream',
          'cache-control': 'no-store',
        });
        this.listeners.add(response);
        request.on('close', () => this.listeners.delete(response));
        response.write(
          `data: ${JSON.stringify({ type: 'devices', devices: sync.devices() } satisfies Notice)}\n\n`,
        );
        return;

      case 'POST invitation': {
        const { invitation, until } = sync.invite(this.parts.fingerprint, this.parts.linkPort);
        if (invitation.hosts.length === 0)
          throw new HttpError(409, 'Ez a gép most nincs helyi hálózaton. Csatlakozz a Wi-Fire.');
        return json(response, 200, { text: toText(invitation), until });
      }

      case 'POST sync':
        return json(response, 200, await sync.syncAll());
    }

    const device = /^DELETE devices\/([\w-]+)$/.exec(route)?.[1];
    if (device) {
      await sync.forget(device);
      return json(response, 200, {});
    }

    throw new HttpError(404, 'Nincs ilyen.');
  }

  private async file(pathname: string, response: ServerResponse): Promise<void> {
    const name = normalize(decodeURIComponent(pathname)).replace(/^\/+/, '') || 'index.html';
    // The service worker is for the phone. Here it would only keep an old version alive.
    if (name.startsWith('..') || name === 'ngsw-worker.js')
      throw new HttpError(404, 'Nincs ilyen.');

    const content = await readFile(join(this.parts.files, name)).catch(() => {
      throw new HttpError(404, 'Nincs ilyen.');
    });

    const isPage = name === 'index.html';
    response.writeHead(200, {
      'content-type': TYPES[extname(name)] ?? 'application/octet-stream',
      'cache-control': isPage ? 'no-store' : 'public, max-age=31536000',
      'x-frame-options': 'DENY',
    });
    // How the app knows that it runs from here, and that the diary is kept by this program.
    response.end(
      isPage
        ? content.toString().replace('</head>', '<meta name="feedme-mac" content="1" /></head>')
        : content,
    );
  }
}

function json(response: ServerResponse, status: number, value: unknown): void {
  response
    .writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' })
    .end(JSON.stringify(value));
}

function signIn(response: ServerResponse, session: string): void {
  const year = 365 * 24 * 3600;
  response.setHeader(
    'set-cookie',
    `${COOKIE}=${session}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${year}`,
  );
  json(response, 200, {});
}

function cookieOf({ headers }: IncomingMessage): string | undefined {
  const found = headers.cookie?.split('; ').find((pair) => pair.startsWith(`${COOKIE}=`));
  return found?.slice(COOKIE.length + 1);
}

async function body(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY) throw new HttpError(413, 'Túl nagy.');
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'Hibás kérés.');
  }
}

async function credentials(
  request: IncomingMessage,
): Promise<{ username: string; password: string }> {
  const { username, password } = ((await body(request)) ?? {}) as Record<string, unknown>;
  const sound = [username, password].every((value) => typeof value === 'string' && value.trim());
  if (!sound) throw new HttpError(400, 'Felhasználónév és jelszó is kell.');
  return { username: (username as string).trim(), password: password as string };
}

function checkedOr400(value: unknown): Changes {
  try {
    return checked(value, KEY_PATHS);
  } catch {
    throw new HttpError(400, 'Hibás kérés.');
  }
}
