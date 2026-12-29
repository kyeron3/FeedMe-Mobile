import { Signal } from '@angular/core';

/**
 * - `checking`: not known yet, for a moment at the start
 * - `none`: nobody has set a name and a password here so far
 */
export type AccountState = 'checking' | 'none' | 'signed-out' | 'signed-in';

/**
 * Who uses the app here. Each device has its own name and password: there is no server that could
 * know one for all of them, and signing in has to work without a network.
 */
export abstract class Account {
  abstract readonly state: Signal<AccountState>;
  abstract readonly username: Signal<string | null>;

  abstract create(username: string, password: string): Promise<void>;

  /** False where the name or the password is wrong. */
  abstract signIn(username: string, password: string): Promise<boolean>;

  abstract signOut(): Promise<void>;
}
