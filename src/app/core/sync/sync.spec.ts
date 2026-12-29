import 'fake-indexeddb/auto';
import { TestBed } from '@angular/core/testing';
import { LocalStore } from '../store/local-store';
import { COLLECTION_NAMES, Changes, KEY_PATHS } from '../store/records';
import { fromText, macDescription, neighbours } from './address';
import { checked, count, indexOf, newerOf, pick, Tables } from './merge';
import { Refused, Wire } from './wire';

const day = (date: string, modified: number, neatKcal = 0): Changes['days'] =>
  [{ date, modified, neatKcal }] as Changes['days'];

function tables(changes: Changes): Tables {
  const all = Object.fromEntries(COLLECTION_NAMES.map((name) => [name, new Map()]));
  for (const record of changes.days ?? []) all['days'].set(record.date, record);
  return all as unknown as Tables;
}

describe('merge', () => {
  const phone = tables({ days: [...day('2027-01-04', 5, 100)!, ...day('2027-01-05', 7)!] });
  const mac = tables({ days: [...day('2027-01-04', 9, 200)!, ...day('2027-01-06', 3)!] });

  it('sends what it is asked for, and nothing it has not got', () => {
    expect(indexOf(phone).days).toEqual([
      ['2027-01-04', 5],
      ['2027-01-05', 7],
    ]);
    const sent = pick(phone, { days: ['2027-01-05', '2027-01-06'] });
    expect(sent.days?.map((d) => d.modified)).toEqual([7]);
  });

  it('does not let an older state replace a newer one', () => {
    expect(count(newerOf(mac, { days: day('2027-01-04', 5) }, KEY_PATHS))).toBe(0);
    expect(count(newerOf(mac, { days: day('2027-01-04', 9) }, KEY_PATHS))).toBe(0);
    expect(count(newerOf(mac, { days: day('2027-01-04', 10) }, KEY_PATHS))).toBe(1);
  });

  it('refuses what is not a set of records', () => {
    for (const wrong of [
      null,
      { other: [] },
      { days: {} },
      { days: [null] },
      { days: [{ date: '2027-01-04' }] },
      { days: [{ date: '2027-01-04', modified: 1e300 }] },
      { entries: [{ id: 'x', modified: 1 }] },
    ])
      expect(() => checked(wrong, KEY_PATHS)).toThrow();
    expect(checked({ days: day('2027-01-04', 1) }, KEY_PATHS).days).toHaveLength(1);
  });
});

describe('LocalStore and the sync', () => {
  it('takes in news once, and stamps later edits after them', async () => {
    const store = TestBed.inject(LocalStore);
    const ahead = Date.now() + 3_600_000;

    expect(await store.receive({ days: day('2027-01-04', ahead) })).toBe(1);
    expect(store.arrivals()).toBe(1);
    expect(await store.receive({ days: day('2027-01-04', ahead) })).toBe(0);
    expect(store.arrivals()).toBe(1);
    expect(store.now()).toBeGreaterThan(ahead);
  });
});

describe('Wire', () => {
  function pair(answer: (type: string, body: unknown) => Promise<unknown>): [Wire, Wire] {
    const near: Wire = new Wire((chunk) => queueMicrotask(() => far.receive(chunk)), answer);
    const far: Wire = new Wire((chunk) => queueMicrotask(() => near.receive(chunk)), answer);
    return [near, far];
  }

  it('carries long messages in pieces, accents and all', async () => {
    const [near] = pair(async (_, body) => body);
    const text = 'árvíztűrő tükörfúrógép '.repeat(5_000);
    expect(await near.ask('echo', { text })).toEqual({ text });
  });

  it('hands over the reason of a refusal, and lets go when the line is lost', async () => {
    const [near] = pair(async () => {
      throw new Refused('expired');
    });
    await expect(near.ask('pair')).rejects.toMatchObject({ reason: 'expired' });

    const alone = new Wire(
      () => undefined,
      async () => ({}),
    );
    const asked = alone.ask('hello');
    alone.close();
    await expect(asked).rejects.toMatchObject({ reason: 'lost' });
  });
});

describe('address', () => {
  const invitation = {
    fingerprint: 'ab'.repeat(32),
    port: 6501,
    hosts: ['192.168.1.20', '10.0.0.7'],
    code: '0f'.repeat(16),
  };

  it('reads the QR code', () => {
    const { fingerprint, code } = invitation;
    const text = `FEEDME1/${fingerprint}/6501/192.168.1.20+10.0.0.7/${code}`.toUpperCase();
    expect(fromText(text)).toEqual(invitation);
    expect(fromText('https://example.com')).toBeNull();
    expect(fromText(text.slice(0, -1))).toBeNull();
  });

  it('describes the Mac the way a browser expects', () => {
    const lines = macDescription(invitation).split('\r\n');
    expect(lines).toContain(`a=fingerprint:sha-256 ${Array(32).fill('AB').join(':')}`);
    expect(lines.filter((line) => line.startsWith('a=candidate:'))).toHaveLength(2);
  });

  it('knows the other addresses of the same networks', () => {
    const all = neighbours(['192.168.1.20', '192.168.1.21']);
    expect(all).toHaveLength(254);
    expect(all.at(-1)).toBe('192.168.1.254');
  });
});
