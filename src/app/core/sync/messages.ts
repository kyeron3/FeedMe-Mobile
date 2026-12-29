/** What the app and FeedMe on the Mac say to each other over the wire. Types only. */

import type { Changes } from '../store/records';
import type { Index, Keys } from './merge';

/**
 * Somebody's account, on its way from one device to another. The password is not in it, only what a
 * typed one is checked against: PBKDF2 with SHA-256, the salt and the hash in base64.
 */
export interface AccountRecord {
  username: string;
  rounds: number;
  salt: string;
  hash: string;
  /** When the password was chosen, in milliseconds since 1970. The later one counts. */
  changed: number;
}

/** Sent with the QR code's one-time code. The key is what the device proves itself with later. */
export interface PairRequest {
  code: string;
  device: string;
  key: string;
  name: string;
  /** Null on a device nobody uses yet, which then asks to join the account the code belongs to. */
  account: AccountRecord | null;
  join: boolean;
}

export interface HelloRequest {
  device: string;
  key: string;
  account: AccountRecord | null;
}

/** The answer to both of the above. */
export interface Welcome {
  name: string;
  hosts: string[];
  /** What this device should use from now on, when that is not what it has. */
  account?: AccountRecord | null;
  /** The code was the Mac's sign-in prompt's, and that has let the user in. */
  signedIn?: boolean;
}

/** Device to Mac, asked by the Export button: 'index', then 'records' with what was wanted. */
export interface IndexAnswer {
  want: Keys;
}

export interface RecordsAnswer {
  saved: number;
}

/** Mac to device, asked by the Szinkron button: 'your-index', then 'exchange'. */
export type YourIndexAnswer = Index;

export interface ExchangeRequest {
  give: Changes;
  want: Keys;
}

export interface ExchangeAnswer {
  records: Changes;
  saved: number;
}
