import { Service, signal } from '@angular/core';
import type { AccountRecord } from '../sync/messages';

/** `none`: nobody has set a name and a password on this device so far. */
export type AccountState = 'none' | 'signed-out' | 'signed-in';

const ACCOUNT = 'feedme.account';
const SIGNED_IN = 'feedme.signed-in';

/** Slow on purpose: about a third of a second here, and years for whoever tries every word. */
const ROUNDS = 600_000;

/**
 * Who uses the app here. It keeps others who pick the device up out of the app. It does not encrypt
 * the diary: that is what the lock of the device itself is for.
 *
 * There is no server that could know one account for every device, and signing in has to work
 * without a network. So each device keeps its own copy, and the sync with the Mac makes them the
 * same: the password chosen last counts everywhere.
 */
@Service()
export class Account {
  private saved = read();
  private readonly current = signal<AccountState>(
    !this.saved ? 'none' : localStorage.getItem(SIGNED_IN) === 'yes' ? 'signed-in' : 'signed-out',
  );
  private readonly name = signal(this.saved?.username ?? null);

  readonly state = this.current.asReadonly();
  readonly username = this.name.asReadonly();

  /** For the Mac. There is no password in it, only what a typed one is checked against. */
  get record(): AccountRecord | null {
    return this.saved;
  }

  async create(username: string, password: string): Promise<void> {
    this.save(await made(username.trim(), password, Date.now()));
    this.enter();
  }

  /** False where the name or the password is wrong. */
  async signIn(username: string, password: string): Promise<boolean> {
    if (!this.saved || !sameName(username, this.saved.username)) return false;
    if (!(await matches(password, this.saved))) return false;

    this.enter();
    return true;
  }

  /** False where the current password is wrong. */
  async changePassword(current: string, next: string): Promise<boolean> {
    if (!this.saved || !(await matches(current, this.saved))) return false;

    // Later than the one before even when that came from a Mac whose clock is ahead.
    const changed = Math.max(Date.now(), this.saved.changed + 1);
    this.save(await made(this.saved.username, next, changed));
    return true;
  }

  /**
   * Takes over the account as the Mac knows it. On a device nobody uses yet that is also the sign-in:
   * it was let in by whoever is signed in on the Mac. Anywhere else only the same person's counts.
   */
  adopt(account: AccountRecord): void {
    const isNew = !this.saved;
    if (!isNew && !sameName(account.username, this.saved!.username)) return;

    // Read before it is kept: an account that cannot be checked against would lock everyone out.
    if (!fromBase64(account.salt).length || !fromBase64(account.hash).length || account.rounds < 1)
      throw new Error('Not a usable account.');

    const { username, rounds, salt, hash, changed } = account;
    this.save({ username, rounds, salt, hash, changed });
    if (isNew) this.enter();
  }

  signOut(): void {
    localStorage.removeItem(SIGNED_IN);
    // A fresh start rather than a changed screen: nothing of the diary stays in the memory.
    location.reload();
  }

  private save(account: AccountRecord): void {
    localStorage.setItem(ACCOUNT, JSON.stringify(account));
    this.saved = account;
    this.name.set(account.username);
  }

  private enter(): void {
    localStorage.setItem(SIGNED_IN, 'yes');
    this.current.set('signed-in');
  }
}

function read(): AccountRecord | null {
  try {
    const saved = JSON.parse(localStorage.getItem(ACCOUNT) ?? 'null') as AccountRecord | null;
    // Up to the end of 2026 the salt was used as the text it was written down in, and no time was
    // kept. One millisecond is before every choice since, and after a Mac account nobody chose.
    return saved && saved.changed === undefined
      ? {
          username: saved.username,
          rounds: saved.rounds,
          salt: toBase64(new TextEncoder().encode(saved.salt)),
          hash: toBase64(
            Uint8Array.from(saved.hash.match(/../g) ?? [], (byte) => parseInt(byte, 16)),
          ),
          changed: 1,
        }
      : saved;
  } catch {
    return null;
  }
}

async function made(username: string, password: string, changed: number): Promise<AccountRecord> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, ROUNDS);
  return { username, rounds: ROUNDS, salt: toBase64(salt), hash, changed };
}

async function matches(password: string, { salt, hash, rounds }: AccountRecord): Promise<boolean> {
  return (await derive(password, fromBase64(salt), rounds)) === hash;
}

async function derive(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  rounds: number,
): Promise<string> {
  // NFKC: the same accented letter can be typed as one character or as two.
  const secret = new TextEncoder().encode(password.normalize('NFKC'));
  const key = await crypto.subtle.importKey('raw', secret, 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds },
    key,
    256,
  );
  return toBase64(new Uint8Array(bits));
}

const sameName = (a: string, b: string): boolean =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

const toBase64 = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));

const fromBase64 = (text: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));
