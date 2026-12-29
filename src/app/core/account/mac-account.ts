import { signal } from '@angular/core';
import { askMacProgram, MacProgramError } from '../mac/mac-program';
import { Account, AccountState } from './account';

interface Answer {
  exists: boolean;
  signedIn: boolean;
  username: string | null;
}

/** The account on the Mac. The program keeps it, and gives out nothing before the sign-in. */
export class MacAccount implements Account {
  private readonly current = signal<AccountState>('checking');
  private readonly name = signal<string | null>(null);

  readonly state = this.current.asReadonly();
  readonly username = this.name.asReadonly();

  constructor() {
    askMacProgram<Answer>('GET', 'account').then(
      ({ exists, signedIn, username }) => {
        this.name.set(username);
        this.current.set(signedIn ? 'signed-in' : exists ? 'signed-out' : 'none');
      },
      // Not running: the form is shown, and says so on the first try.
      () => this.current.set('signed-out'),
    );
  }

  async create(username: string, password: string): Promise<void> {
    await askMacProgram('POST', 'account', { username, password });
    this.enter(username);
  }

  async signIn(username: string, password: string): Promise<boolean> {
    try {
      await askMacProgram('POST', 'session', { username, password });
    } catch (error) {
      if (error instanceof MacProgramError && error.status === 401) return false;
      throw error;
    }
    this.enter(username);
    return true;
  }

  async signOut(): Promise<void> {
    await askMacProgram('DELETE', 'session');
    location.reload();
  }

  private enter(username: string): void {
    this.name.set(username.trim());
    this.current.set('signed-in');
  }
}
