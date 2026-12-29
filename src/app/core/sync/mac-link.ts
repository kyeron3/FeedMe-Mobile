import { DOCUMENT } from '@angular/common';
import { inject, Service, signal } from '@angular/core';
import { LocalStore } from '../store/local-store';
import { KEY_PATHS } from '../store/records';
import { Invitation, MacAddress, neighbours } from './address';
import { call, Call } from './call';
import { checked, Index, indexOf, pick } from './merge';
import { ExchangeAnswer, ExchangeRequest, IndexAnswer, RecordsAnswer, Welcome } from './messages';
import { Refused } from './wire';

const STORAGE_KEY = 'feedme.mac';

/** Between two tries while the app is on screen. The Mac's button waits longer than this. */
const PAUSE_MS = 4_000;
const CALL_MS = 5_000;
/** Going through every address of the network takes longer than trying the ones we know. */
const SEARCH_MS = 20_000;

/** The Mac this device belongs to. */
export interface PairedMac extends MacAddress {
  name: string;
  /** This device's own id and key, made when it was paired. */
  device: string;
  key: string;
  lastSync: number | null;
}

/** `removed`: the Mac does not know this device any more. */
export type LinkState = 'searching' | 'connected' | 'removed';

/**
 * The phone's end of the sync. While the app is on screen it keeps a line open to the Mac when
 * the two are on the same network, so the Szinkron button there finds it, and the Export button
 * here is quick. The home screen app cannot be called from outside, so it always calls first.
 */
@Service()
export class MacLink {
  private readonly store = inject(LocalStore);
  private readonly document = inject(DOCUMENT);

  private readonly paired = signal<PairedMac | null>(read());
  private readonly current = signal<LinkState>('searching');

  readonly mac = this.paired.asReadonly();
  readonly state = this.current.asReadonly();

  private open: Call | null = null;
  private calling: Promise<Call> | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private started = false;

  /** Called once somebody has signed in: before that the diary is not given to anyone. */
  start(): void {
    if (this.started) return;
    this.started = true;

    this.document.addEventListener('visibilitychange', () => {
      if (this.onScreen()) this.keepTrying(0);
      // The system freezes an app in the background, and the line with it.
      else this.hangUp();
    });
    this.keepTrying(0);
  }

  /** What was read off the QR code, and the name this device should have on the Mac. */
  async pair(invitation: Invitation, name: string): Promise<void> {
    const { code, ...address } = invitation;
    const device = this.paired()?.device ?? randomHex(16);
    const key = randomHex(32);

    this.hangUp();
    const line = await this.dial(address, address.hosts, CALL_MS * 2);
    try {
      const welcome = await line.wire.ask<Welcome>('pair', { code, device, key, name });
      this.save({ ...address, ...welcome, device, key, lastSync: null });
      this.connected(line);
    } catch (error) {
      line.close();
      throw error;
    }
  }

  /** The Export button: everything the Mac has not got yet. Returns how many records that was. */
  async export(): Promise<number> {
    const { wire } = this.open ?? (await this.reach(true));

    const { want } = await wire.ask<IndexAnswer>('index', await this.store.look(indexOf));
    const records = await this.store.look((tables) => pick(tables, want));
    const { saved } = await wire.ask<RecordsAnswer>('records', records, SEARCH_MS * 3);

    this.synced();
    return saved;
  }

  unpair(): void {
    this.hangUp();
    this.save(null);
  }

  // --- the line ---

  private keepTrying(wait: number): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(async () => {
      if (this.open || !this.wanted()) return;
      // Not on this network, or the program is not running: the usual case, and not an error.
      await this.reach(false).catch(() => undefined);
      if (!this.open && this.wanted()) this.keepTrying(PAUSE_MS);
    }, wait);
  }

  private wanted(): boolean {
    return this.started && this.onScreen() && !!this.paired() && this.current() !== 'removed';
  }

  /**
   * An open line to the Mac. `search` also looks through the rest of the network, for when the
   * router gave the Mac a new address. That knocks on every door of whatever network this is, so
   * it is only done when the user asked for something.
   */
  private async reach(search: boolean): Promise<Call> {
    const busy = this.calling;
    if (busy) {
      const line = await busy.catch(() => null);
      if (line || !search) return line ?? Promise.reject(new Refused('unreachable'));
    }

    this.calling = this.reachNow(search).finally(() => (this.calling = null));
    return this.calling;
  }

  private async reachNow(search: boolean): Promise<Call> {
    const mac = this.paired();
    if (!mac) throw new Refused('unreachable');

    let line: Call;
    try {
      line = await this.dial(mac, mac.hosts, CALL_MS);
    } catch (error) {
      if (!search) throw error;
      line = await this.dial(mac, neighbours(mac.hosts), SEARCH_MS);
    }

    try {
      const { device, key } = mac;
      const welcome = await line.wire.ask<Welcome>('hello', { device, key });
      this.save({ ...mac, ...welcome });
      this.connected(line);
      return line;
    } catch (error) {
      line.close();
      if (error instanceof Refused && error.reason === 'unknown') this.current.set('removed');
      throw error;
    }
  }

  private dial(address: MacAddress, hosts: string[], timeout: number): Promise<Call> {
    return call(
      { ...address, hosts },
      timeout,
      (type, body) => this.answer(type, body),
      () => {
        this.open = null;
        if (this.current() === 'connected') this.current.set('searching');
        if (this.wanted()) this.keepTrying(PAUSE_MS);
      },
    );
  }

  private connected(line: Call): void {
    this.open = line;
    this.current.set('connected');
  }

  private hangUp(): void {
    clearTimeout(this.timer);
    const line = this.open;
    this.open = null;
    this.current.set('searching');
    line?.close();
  }

  // --- what the Mac asks for ---

  private async answer(type: string, body: unknown): Promise<unknown> {
    // Nothing is asked before the Mac has accepted this device, and only our Mac can be here.
    if (type === 'your-index') return (await this.store.look(indexOf)) satisfies Index;

    if (type === 'exchange') {
      const { give, want } = body as ExchangeRequest;
      const records = await this.store.look((tables) => pick(tables, want));
      const saved = await this.store.receive(checked(give, KEY_PATHS));
      this.synced();
      return { records, saved } satisfies ExchangeAnswer;
    }

    throw new Refused('unsupported');
  }

  private synced(): void {
    const mac = this.paired();
    if (mac) this.save({ ...mac, lastSync: Date.now() });
  }

  private onScreen(): boolean {
    return this.document.visibilityState === 'visible';
  }

  private save(mac: PairedMac | null): void {
    this.paired.set(mac);
    if (mac) localStorage.setItem(STORAGE_KEY, JSON.stringify(mac));
    else localStorage.removeItem(STORAGE_KEY);
  }
}

function read(): PairedMac | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as PairedMac | null;
  } catch {
    return null;
  }
}

function randomHex(bytes: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}
