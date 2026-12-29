import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import type { Changes } from '../src/app/core/store/records.ts';
import { type Invitation, fromText, macDescription } from '../src/app/core/sync/address.ts';
import type {
  ExchangeRequest,
  IndexAnswer,
  SyncResult,
  Welcome,
} from '../src/app/core/sync/messages.ts';
import { Wire } from '../src/app/core/sync/wire.ts';
import { start } from './program.ts';

const werift = createRequire(import.meta.url)('werift') as typeof import('werift');

const WEB = 6590;
const LINK = 6591;
const PASSWORD = 'csak-teszthez';
const KEY = 'k'.repeat(64);

let folder: string;
let files: string;
let program: { close: () => Promise<void> };
let cookie = '';

before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'feedme-test-'));
  files = await mkdtemp(join(tmpdir(), 'feedme-files-'));
  await writeFile(join(files, 'index.html'), '<html><head></head><body></body></html>');
  program = await begin();
});

after(async () => {
  await program.close();
  await rm(folder, { recursive: true });
  await rm(files, { recursive: true });
});

const begin = () =>
  start({
    folder,
    files,
    webPort: WEB,
    linkPort: LINK,
    hosts: () => ['127.0.0.1'],
    lookAround: 300,
  });

/** One request to the Mac's page server, with any headers: fetch would not let the Host be faked. */
function ask(
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
): Promise<{ status: number; text: string; cookie: string }> {
  return new Promise((resolve, reject) => {
    const own = { origin: `http://localhost:${WEB}`, host: `localhost:${WEB}`, cookie };
    const sent = request(
      { host: '127.0.0.1', port: WEB, method, path, headers: { ...own, ...headers } },
      (response) => {
        let text = '';
        response.on('data', (part) => (text += part));
        response.on('end', () =>
          resolve({
            status: response.statusCode!,
            text,
            cookie: response.headers['set-cookie']?.[0] ?? '',
          }),
        );
      },
    );
    sent.on('error', reject);
    sent.end(body === undefined ? undefined : JSON.stringify(body));
  });
}

async function invite(): Promise<Invitation> {
  const { text } = JSON.parse((await ask('POST', '/api/invitation')).text);
  return fromText(text)!;
}

/** Stands in for the phone. Another WebRTC program, but the same messages. */
async function phone(
  address: Invitation,
  answer: (type: string, body: unknown) => Promise<unknown> = async () => ({}),
): Promise<{ wire: Wire; close: () => Promise<void> }> {
  const peer = new werift.RTCPeerConnection({
    iceServers: [],
    iceUseDefaultStunServer: false,
    iceUseIpv6: false,
    iceInterfaceAddresses: { udp4: '127.0.0.1' },
    iceAdditionalHostAddresses: ['127.0.0.1'],
  });
  const channel = peer.createDataChannel('feedme');
  const wire = new Wire((chunk) => channel.send(Buffer.from(chunk)), answer);
  channel.onMessage.subscribe((message) => wire.receive(message as Buffer));

  const open = channel.stateChanged.watch((state) => state === 'open', 5_000);
  await peer.setLocalDescription(await peer.createOffer());
  await peer.setRemoteDescription({ type: 'answer', sdp: macDescription(address) });
  await open;
  return {
    wire,
    close: async () => {
      wire.close();
      await peer.close();
    },
  };
}

const day = (date: string, modified: number, more = {}): Changes =>
  ({ days: [{ date, modified, ...more }] }) as unknown as Changes;

const storedDays = async (): Promise<{ date: string; modified: number }[]> =>
  JSON.parse((await ask('GET', '/api/records')).text).days;

test('nothing is given out before the sign-in, and only to its own page', async () => {
  assert.equal((await ask('GET', '/api/records')).status, 401);
  assert.equal((await ask('POST', '/api/invitation')).status, 401);
  assert.equal((await ask('GET', '/api/account', undefined, { host: 'evil.example' })).status, 403);
  const account = { username: 'proba', password: PASSWORD };
  const foreign = { origin: 'https://evil.example' };
  assert.equal((await ask('POST', '/api/account', account, foreign)).status, 403);

  const made = await ask('POST', '/api/account', account);
  assert.equal(made.status, 200);
  assert.match(made.cookie, /HttpOnly; SameSite=Strict/);
  assert.equal((await ask('POST', '/api/account', account)).status, 409);
  assert.equal(
    (await ask('POST', '/api/session', { ...account, password: 'rossz-jelszo' })).status,
    401,
  );

  cookie = made.cookie.split(';')[0];
  assert.equal((await ask('GET', '/api/records')).status, 200);
  assert.match((await ask('GET', '/')).text, /name="feedme-mac"/);
  assert.equal((await ask('GET', '/../../package.json')).status, 404);
  assert.equal((await ask('GET', '/%2e%2e/%2e%2e/package.json')).status, 404);
});

test('a code pairs one device, once', async () => {
  const first = await invite();
  const second = await invite();
  const hello = { device: 'a', key: KEY };
  const request = { ...hello, name: 'Teszt telefon' };

  const line = await phone(second);
  const refused = (reason: string) => (error: { reason?: string }) => error.reason === reason;
  await assert.rejects(line.wire.ask('index', {}), refused('unknown'));
  await assert.rejects(line.wire.ask('hello', hello), refused('unknown'));
  await assert.rejects(line.wire.ask('pair', { ...request, code: first.code }), refused('expired'));

  const welcome = await line.wire.ask<Welcome>('pair', { ...request, code: second.code });
  assert.deepEqual(welcome.hosts, ['127.0.0.1']);
  await assert.rejects(
    line.wire.ask('pair', { ...request, device: 'b', code: second.code }),
    refused('expired'),
  );
  await line.close();

  const later = await phone(second);
  await assert.rejects(
    later.wire.ask('hello', { ...hello, key: 'x'.repeat(64) }),
    refused('unknown'),
  );
  await later.wire.ask('hello', hello);
  await later.close();

  // The key is not on the Mac in a form that could be used from another device.
  assert.ok(!(await readFile(join(folder, 'mac.json'), 'utf8')).includes(KEY));
});

test('the phone exports, and only what the Mac has not got', async () => {
  const line = await phone(await invite());
  await line.wire.ask('hello', { device: 'a', key: KEY });

  const { want } = await line.wire.ask<IndexAnswer>('index', { days: [['2027-01-04', 10]] });
  assert.deepEqual(want, { days: ['2027-01-04'] });
  assert.deepEqual(await line.wire.ask('records', day('2027-01-04', 10)), { saved: 1 });
  assert.deepEqual(await line.wire.ask('records', day('2027-01-04', 10)), { saved: 0 });
  assert.deepEqual(await line.wire.ask('index', { days: [['2027-01-04', 10]] }), { want: {} });
  await assert.rejects(line.wire.ask('records', { days: [{ date: '2027-01-05' }] }));

  assert.deepEqual(
    (await storedDays()).map(({ date }) => date),
    ['2027-01-04'],
  );
  await line.close();
});

test('the button on the Mac brings both sides to the same state', async () => {
  await ask('POST', '/api/records', day('2027-01-06', 20));

  let given: Changes = {};
  const line = await phone(await invite(), async (type, body) => {
    // Deleted on the phone since the export, and a new day added.
    if (type === 'your-index')
      return {
        days: [
          ['2027-01-04', 30],
          ['2027-01-05', 5],
        ],
      };
    const { give, want } = body as ExchangeRequest;
    given = give;
    assert.deepEqual(want, { days: ['2027-01-04', '2027-01-05'] });
    const records = {
      days: [
        ...day('2027-01-04', 30, { deleted: true }).days!,
        ...day('2027-01-05', 5, { neatKcal: 300 }).days!,
      ],
    };
    return { records, saved: 1 };
  });
  await line.wire.ask('hello', { device: 'a', key: KEY });

  const [result] = JSON.parse((await ask('POST', '/api/sync')).text) as SyncResult[];
  assert.equal(result.outcome, 'done');
  assert.equal(result.toMac, 2);
  assert.deepEqual(
    given.days?.map(({ date }) => date),
    ['2027-01-06'],
  );
  assert.equal((await storedDays()).length, 3);
  assert.ok(
    (await storedDays()).some(
      (d) => d.date === '2027-01-04' && 'deleted' in d && d.modified === 30,
    ),
  );
  await line.close();
});

test('with two devices, one press gives each of them what the other one has', async () => {
  const known: Record<string, Map<string, number>> = {
    a: new Map([['2027-02-01', 40]]),
    c: new Map([['2027-02-02', 41]]),
  };
  const lines = [];

  for (const [id, days] of Object.entries(known)) {
    const invitation = await invite();
    const line = await phone(invitation, async (type, body) => {
      if (type === 'your-index') return { days: [...days] };
      const { give, want } = body as ExchangeRequest;
      const records = {
        days: (want.days ?? []).flatMap((date) => day(String(date), days.get(String(date))!).days!),
      };
      for (const { date, modified } of give.days ?? []) days.set(date, modified);
      return { records, saved: give.days?.length ?? 0 };
    });
    await line.wire.ask('pair', { code: invitation.code, device: id, key: KEY, name: id });
    lines.push(line);
  }

  const results = JSON.parse((await ask('POST', '/api/sync')).text) as SyncResult[];
  assert.deepEqual(
    results.map(({ outcome }) => outcome),
    ['done', 'done'],
  );
  const everything = new Map((await storedDays()).map(({ date, modified }) => [date, modified]));
  assert.equal(everything.get('2027-02-01'), 40);
  assert.equal(everything.get('2027-02-02'), 41);
  for (const days of Object.values(known))
    assert.deepEqual([...days].sort(), [...everything].sort());

  for (const line of lines) await line.close();
  await ask('DELETE', '/api/devices/c');
});

test('a device that is not here is reported, and everything survives a restart', async () => {
  await program.close();
  program = await begin();

  const [result] = JSON.parse((await ask('POST', '/api/sync')).text) as SyncResult[];
  assert.equal(result.outcome, 'missing');
  assert.equal((await storedDays()).length, 5);
  assert.equal((await readdir(join(folder, 'mentesek'))).length, 1);

  const line = await phone(await invite());
  await line.wire.ask('hello', { device: 'a', key: KEY });
  await ask('DELETE', '/api/devices/a');
  await assert.rejects(line.wire.ask('index', {}, 1_000));
  await line.close();
});

test('a damaged diary file is left alone, not replaced with an empty one', async () => {
  await program.close();
  const path = join(folder, 'naplo.json');
  const good = await readFile(path, 'utf8');

  await writeFile(path, good.slice(0, 40));
  await assert.rejects(begin());
  assert.equal((await readFile(path, 'utf8')).length, 40);

  await writeFile(path, good);
  program = await begin();
});
