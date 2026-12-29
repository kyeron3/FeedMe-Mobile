import { signal } from '@angular/core';
import { Account, AccountState } from './account';

const ACCOUNT = 'feedme.account';
const SIGNED_IN = 'feedme.signed-in';

/** Slow on purpose: about a third of a second here, and years for whoever tries every word. */
const ROUNDS = 600_000;

interface Saved {
  username: string;
  salt: string;
  hash: string;
  rounds: number;
}

/**
 * The account on a phone or tablet. It keeps others who pick the device up out of the app. It
 * does not encrypt the diary: that is what the lock of the device itself is for.
 */
export class DeviceAccount implements Account {
  private readonly saved = read();
  private readonly current = signal<AccountState>(
    !this.saved.account ? 'none' : this.saved.signedIn ? 'signed-in' : 'signed-out',
  );
  private readonly name = signal(this.saved.account?.username ?? null);

  readonly state = this.current.asReadonly();
  readonly username = this.name.asReadonly();

  async create(username: string, password: string): Promise<void> {
    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
    const hash = await derive(password, salt, ROUNDS);
    const account: Saved = { username: username.trim(), salt, hash, rounds: ROUNDS };

    localStorage.setItem(ACCOUNT, JSON.stringify(account));
    this.enter(account);
  }

  async signIn(username: string, password: string): Promise<boolean> {
    const { account } = read();
    if (!account) return false;

    const hash = await derive(password, account.salt, account.rounds);
    const sameName = username.trim().toLowerCase() === account.username.toLowerCase();
    if (hash !== account.hash || !sameName) return false;

    this.enter(account);
    return true;
  }

  async signOut(): Promise<void> {
    localStorage.removeItem(SIGNED_IN);
    // A fresh start rather than a changed screen: nothing of the diary stays in the memory.
    location.reload();
  }

  private enter({ username }: Saved): void {
    localStorage.setItem(SIGNED_IN, 'yes');
    this.name.set(username);
    this.current.set('signed-in');
  }
}

function read(): { account: Saved | null; signedIn: boolean } {
  try {
    const account = JSON.parse(localStorage.getItem(ACCOUNT) ?? 'null') as Saved | null;
    return { account, signedIn: localStorage.getItem(SIGNED_IN) === 'yes' };
  } catch {
    return { account: null, signedIn: false };
  }
}

async function derive(password: string, salt: string, rounds: number): Promise<string> {
  const encoder = new TextEncoder();
  // NFKC: the same accented letter can be typed as one character or as two.
  const secret = encoder.encode(password.normalize('NFKC'));
  const key = await crypto.subtle.importKey('raw', secret, 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: rounds },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
