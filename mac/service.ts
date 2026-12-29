import type { Changes } from '../src/app/core/store/records.ts';
import { KEY_PATHS } from '../src/app/core/store/records.ts';
import type { Invitation } from '../src/app/core/sync/address.ts';
import type { Index } from '../src/app/core/sync/merge.ts';
import { checked, count, indexOf, newsFor, wantedFrom } from '../src/app/core/sync/merge.ts';
import type {
  DeviceView,
  ExchangeAnswer,
  HelloRequest,
  IndexAnswer,
  PairRequest,
  RecordsAnswer,
  SyncResult,
  Welcome,
  YourIndexAnswer,
} from '../src/app/core/sync/messages.ts';
import { Refused, Wire } from '../src/app/core/sync/wire.ts';
import type { Diary } from './diary.ts';
import type { Channel, ChannelEvents } from './link.ts';
import type { Device, Settings } from './settings.ts';

/** What the open pages of the Mac's own app are told. */
export type Notice =
  { type: 'records'; changes: Changes } | { type: 'devices'; devices: DeviceView[] };

/**
 * How long the Szinkron button looks around. An open app calls every few seconds by itself, so a
 * device that has not turned up by then is not here, or does not have the app open.
 */
const LOOK_AROUND_MS = 12_000;

/** Time to say who it is. A caller that does not is not one of ours. */
const INTRODUCTION_MS = 10_000;

const MAX_NAME = 40;

export interface Place {
  name: string;
  hosts: () => string[];
}

/** The part that knows what a sync is: answers the devices, and asks them when the button is used. */
export class SyncService {
  private readonly diary: Diary;
  private readonly settings: Settings;
  private readonly place: Place;
  private readonly tell: (notice: Notice) => void;
  /** The devices connected right now, by id. */
  private readonly online = new Map<string, { wire: Wire; channel: Channel }>();
  private readonly arrivals = new Set<() => void>();
  private readonly lookAround: number;

  constructor(
    diary: Diary,
    settings: Settings,
    place: Place,
    tell: (notice: Notice) => void,
    lookAround = LOOK_AROUND_MS,
  ) {
    this.diary = diary;
    this.settings = settings;
    this.place = place;
    this.tell = tell;
    this.lookAround = lookAround;
  }

  devices(): DeviceView[] {
    return this.settings.devices.map(({ id, name, lastSync }) => ({
      id,
      name,
      lastSync,
      online: this.online.has(id),
    }));
  }

  invite(fingerprint: string, port: number): { invitation: Invitation; until: number } {
    const { code, until } = this.settings.invite();
    return { invitation: { fingerprint, port, hosts: this.place.hosts(), code }, until };
  }

  async forget(id: string): Promise<void> {
    await this.settings.forget(id);
    const open = this.online.get(id);
    this.online.delete(id);
    open?.channel.close();
    this.tellDevices();
  }

  /** The Szinkron button: every paired device that can be found gets the same diary as the Mac. */
  async syncAll(): Promise<SyncResult[]> {
    await this.everyoneHere();
    const results: SyncResult[] = [];
    // One after the other: what the first one brings is then there for the second.
    for (const device of this.settings.devices) results.push(await this.syncWith(device));

    // The first device has not seen yet what the ones after it brought.
    const later = results.slice(1).some(({ toMac }) => toMac > 0);
    if (later) {
      for (const [i, device] of [...this.settings.devices].entries()) {
        if (results[i]?.outcome !== 'done') continue;
        const again = await this.syncWith(device);
        results[i].toMac += again.toMac;
        results[i].toDevice += again.toDevice;
      }
    }

    return results;
  }

  /** A device has called. Until it has said who it is, it gets no answer to anything else. */
  opened(channel: Channel): ChannelEvents {
    let device: Device | null = null;

    const wire = new Wire(
      (chunk) => channel.send(chunk),
      async (type, body: unknown) => {
        if (type === 'pair' || type === 'hello') {
          device = await (type === 'pair'
            ? this.pair(body as PairRequest)
            : this.recognise(body as HelloRequest));
          clearTimeout(introduction);
          this.welcome(device, wire, channel);
          return { name: this.place.name, hosts: this.place.hosts() } satisfies Welcome;
        }

        // Asked every time: the device may have been removed on the Mac since it came in.
        if (!device || this.online.get(device.id)?.wire !== wire) throw new Refused('unknown');

        if (type === 'index')
          return { want: wantedFrom(this.diary.tables, body as Index) } satisfies IndexAnswer;
        if (type === 'records') {
          const saved = await this.take(body);
          await this.settings.synced(device.id);
          this.tellDevices();
          return { saved } satisfies RecordsAnswer;
        }
        throw new Refused('unsupported');
      },
    );

    const introduction = setTimeout(() => channel.close(), INTRODUCTION_MS);

    return {
      receive: (chunk) => wire.receive(chunk),
      closed: () => {
        clearTimeout(introduction);
        wire.close();
        if (!device || this.online.get(device.id)?.wire !== wire) return;
        this.online.delete(device.id);
        this.tellDevices();
      },
    };
  }

  private async pair({ code, device, key, name }: PairRequest): Promise<Device> {
    const sound = [code, device, key, name].every((value) => typeof value === 'string' && value);
    if (!sound || key.length < 32) throw new Refused('invalid');

    const paired = await this.settings.pair(code, device, key, name.slice(0, MAX_NAME));
    if (!paired) throw new Refused('expired');
    return paired;
  }

  private async recognise({ device, key }: HelloRequest): Promise<Device> {
    const known = this.settings.recognise(String(device), String(key));
    if (!known) throw new Refused('unknown');
    return known;
  }

  private welcome({ id }: Device, wire: Wire, channel: Channel): void {
    // The app was closed and opened again, and the old connection has not been missed yet.
    const before = this.online.get(id);
    this.online.set(id, { wire, channel });
    if (before && before.wire !== wire) before.channel.close();
    this.tellDevices();
    for (const arrived of this.arrivals) arrived();
  }

  private async syncWith({ id, name }: Device): Promise<SyncResult> {
    const nothing = { id, name, toMac: 0, toDevice: 0 };
    const wire = this.online.get(id)?.wire;
    if (!wire) return { ...nothing, outcome: 'missing' };

    try {
      const theirs = await wire.ask<YourIndexAnswer>('your-index');
      const { records, saved } = await wire.ask<ExchangeAnswer>('exchange', {
        give: newsFor(this.diary.tables, theirs),
        want: wantedFrom(this.diary.tables, theirs),
      });
      const toMac = await this.take(records);

      await this.settings.synced(id);
      this.tellDevices();
      return { id, name, outcome: 'done', toMac, toDevice: saved };
    } catch (error) {
      console.error(`Nem sikerült a szinkron (${name}):`, error);
      return { ...nothing, outcome: 'failed' };
    }
  }

  private async take(arrived: unknown): Promise<number> {
    const news = await this.diary.take(checked(arrived, KEY_PATHS));
    const saved = count(news);
    if (saved > 0) this.tell({ type: 'records', changes: news });
    return saved;
  }

  /** Until every paired device is here, or there has been time enough for them to turn up. */
  private everyoneHere(): Promise<void> {
    const complete = (): boolean => this.settings.devices.every(({ id }) => this.online.has(id));
    if (complete()) return Promise.resolve();

    return new Promise((resolve) => {
      const finish = (): void => {
        clearTimeout(timer);
        this.arrivals.delete(check);
        resolve();
      };
      const check = (): void => {
        if (complete()) finish();
      };
      const timer = setTimeout(finish, this.lookAround);
      this.arrivals.add(check);
    });
  }

  private tellDevices(): void {
    this.tell({ type: 'devices', devices: this.devices() });
  }
}
