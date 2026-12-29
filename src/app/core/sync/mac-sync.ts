import { inject, Service, signal } from '@angular/core';
import { askMacProgram } from '../mac/mac-program';
import { Snapshot } from '../store/local-database';
import { LocalStore } from '../store/local-store';
import { Changes } from '../store/records';
import { DeviceView, SyncResult } from './messages';

type Notice = { type: 'records'; changes: Changes } | { type: 'devices'; devices: DeviceView[] };

export interface ShownInvitation {
  /** What the QR code says. */
  text: string;
  until: number;
}

/**
 * The Mac page's end of the sync. The work is done by the Mac program; this passes on the button
 * presses, and takes in what the program reports: which devices are here, and what they brought.
 */
@Service()
export class MacSync {
  private readonly store = inject(LocalStore);

  private readonly paired = signal<DeviceView[]>([]);
  private readonly up = signal(true);

  readonly devices = this.paired.asReadonly();

  /** False while the Mac program is not running. */
  readonly running = this.up.asReadonly();

  private events: EventSource | null = null;

  start(): void {
    if (this.events) return;

    let missed = false;
    this.events = new EventSource('/api/events');

    this.events.onopen = () => {
      this.up.set(true);
      if (missed) void this.readAgain();
      missed = false;
    };
    // The browser keeps trying by itself. What came in meanwhile is only in the program's file.
    this.events.onerror = () => {
      this.up.set(false);
      missed = true;
    };
    this.events.onmessage = ({ data }) => {
      const notice = JSON.parse(data) as Notice;
      if (notice.type === 'devices') this.paired.set(notice.devices);
      else void this.store.receive(notice.changes, true);
    };
  }

  invite(): Promise<ShownInvitation> {
    return askMacProgram('POST', 'invitation');
  }

  syncAll(): Promise<SyncResult[]> {
    return askMacProgram('POST', 'sync');
  }

  forget(id: string): Promise<unknown> {
    return askMacProgram('DELETE', `devices/${id}`);
  }

  private async readAgain(): Promise<void> {
    const everything = await askMacProgram<Snapshot>('GET', 'records').catch(() => null);
    if (everything) await this.store.receive(everything, true);
  }
}
