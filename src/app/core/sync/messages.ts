/** What the app and FeedMe on the Mac say to each other over the wire. Types only. */

import type { Changes } from '../store/records';
import type { Index, Keys } from './merge';

/** Sent with the QR code's one-time code. The key is what the device proves itself with later. */
export interface PairRequest {
  code: string;
  device: string;
  key: string;
  name: string;
}

export interface HelloRequest {
  device: string;
  key: string;
}

/** The answer to both of the above. */
export interface Welcome {
  name: string;
  hosts: string[];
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
