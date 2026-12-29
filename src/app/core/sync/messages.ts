/** What the app and the Mac program say to each other over the wire. Types only. */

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

/** One paired device, as the Mac's page lists it. */
export interface DeviceView {
  id: string;
  name: string;
  online: boolean;
  /** Milliseconds since 1970, or null until the first time. */
  lastSync: number | null;
}

/** What one press of the Szinkron button did with one device. */
export interface SyncResult {
  id: string;
  name: string;
  outcome: 'done' | 'missing' | 'failed';
  /** Records new to the Mac, and new to the device. */
  toMac: number;
  toDevice: number;
}
