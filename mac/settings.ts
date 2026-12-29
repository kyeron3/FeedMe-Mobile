import { execFileSync } from 'node:child_process';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { readJson, writeJson } from './files.ts';

interface Account {
  username: string;
  salt: string;
  hash: string;
}

export interface Device {
  id: string;
  name: string;
  /** SHA-256 of the device's key. The key itself is only on the device. */
  keyHash: string;
  lastSync: number | null;
}

interface Saved {
  privateKey: string;
  certificate: string;
  account: Account | null;
  /** SHA-256 of the session cookies, so a restart of the program does not sign anyone out. */
  sessions: string[];
  devices: Device[];
}

const INVITATION_MS = 5 * 60_000;
const KEPT_SESSIONS = 10;

const digest = (value: string): string => createHash('sha256').update(value).digest('hex');
const derive = promisify(scrypt) as (
  secret: string,
  salt: string,
  length: number,
) => Promise<Buffer>;

const same = (a: string, b: string): boolean =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Who may sign in on this Mac, and which devices belong to it. */
export class Settings {
  private readonly path: string;
  private readonly saved: Saved;
  private invitation: { code: string; until: number } | null = null;
  private saving: Promise<void> = Promise.resolve();

  private constructor(path: string, saved: Saved) {
    this.path = path;
    this.saved = saved;
  }

  static async open(folder: string): Promise<Settings> {
    const path = join(folder, 'mac.json');
    const saved = await readJson<Saved>(path);
    if (saved) return new Settings(path, saved);

    const settings = new Settings(path, {
      ...newCertificate(),
      account: null,
      sessions: [],
      devices: [],
    });
    await settings.save();
    return settings;
  }

  get certificate(): { privateKey: string; certificate: string } {
    return this.saved;
  }

  get username(): string | null {
    return this.saved.account?.username ?? null;
  }

  get devices(): readonly Device[] {
    return this.saved.devices;
  }

  // --- signing in on the Mac's own page ---

  async createAccount(username: string, password: string): Promise<string> {
    if (this.saved.account) throw new Error('There is an account already.');

    const salt = randomBytes(16).toString('hex');
    const hash = (await derive(password, salt, 32)).toString('hex');
    this.saved.account = { username, salt, hash };
    return this.startSession();
  }

  /** The new session's cookie, or null where the name or the password is wrong. */
  async signIn(username: string, password: string): Promise<string | null> {
    const account = this.saved.account;
    if (!account) return null;

    const hash = (await derive(password, account.salt, 32)).toString('hex');
    const right =
      same(hash, account.hash) && username.toLowerCase() === account.username.toLowerCase();
    return right ? this.startSession() : null;
  }

  isSignedIn(cookie: string | undefined): boolean {
    return !!cookie && this.saved.sessions.includes(digest(cookie));
  }

  async signOut(cookie: string): Promise<void> {
    this.saved.sessions = this.saved.sessions.filter((session) => session !== digest(cookie));
    await this.save();
  }

  private async startSession(): Promise<string> {
    const cookie = randomBytes(32).toString('hex');
    this.saved.sessions = [...this.saved.sessions, digest(cookie)].slice(-KEPT_SESSIONS);
    await this.save();
    return cookie;
  }

  // --- the devices ---

  /** A code for the QR. Showing a new one makes the one before it worthless. */
  invite(): { code: string; until: number } {
    this.invitation = { code: randomBytes(16).toString('hex'), until: Date.now() + INVITATION_MS };
    return this.invitation;
  }

  async pair(code: string, id: string, key: string, name: string): Promise<Device | null> {
    const invitation = this.invitation;
    if (!invitation || Date.now() > invitation.until || !same(code, invitation.code)) return null;

    this.invitation = null;
    const known = this.saved.devices.find((device) => device.id === id);
    const device = { id, name, keyHash: digest(key), lastSync: known?.lastSync ?? null };
    this.saved.devices = [...this.saved.devices.filter((other) => other.id !== id), device];
    await this.save();
    return device;
  }

  recognise(id: string, key: string): Device | null {
    const device = this.saved.devices.find((known) => known.id === id);
    return device && same(digest(key), device.keyHash) ? device : null;
  }

  async synced(id: string): Promise<void> {
    const device = this.saved.devices.find((known) => known.id === id);
    if (!device) return;
    device.lastSync = Date.now();
    await this.save();
  }

  async forget(id: string): Promise<void> {
    this.saved.devices = this.saved.devices.filter((device) => device.id !== id);
    await this.save();
  }

  private save(): Promise<void> {
    this.saving = this.saving.catch(() => undefined).then(() => writeJson(this.path, this.saved));
    return this.saving;
  }
}

/**
 * The Mac's own certificate. The devices recognise the Mac by its fingerprint, which they get from
 * the QR code, so it is made once and kept: a new one would mean pairing everything again.
 */
function newCertificate(): { privateKey: string; certificate: string } {
  const folder = mkdtempSync(join(tmpdir(), 'feedme-'));
  const [key, certificate] = [join(folder, 'key.pem'), join(folder, 'certificate.pem')];

  try {
    // Named curve: the openssl that comes with macOS writes out the whole curve otherwise, and no
    // browser accepts that.
    const curve = [
      '-pkeyopt',
      'ec_paramgen_curve:prime256v1',
      '-pkeyopt',
      'ec_param_enc:named_curve',
    ];
    const files = ['-keyout', key, '-out', certificate];
    execFileSync(
      '/usr/bin/openssl',
      [
        'req',
        '-x509',
        '-newkey',
        'ec',
        ...curve,
        '-nodes',
        ...files,
        '-days',
        '7300',
        '-subj',
        '/CN=FeedMe',
      ],
      { stdio: 'ignore' },
    );
    return {
      privateKey: readFileSync(key, 'utf8'),
      certificate: readFileSync(certificate, 'utf8'),
    };
  } finally {
    rmSync(folder, { recursive: true });
  }
}
