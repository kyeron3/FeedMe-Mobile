import { execFileSync } from 'node:child_process';
import { networkInterfaces } from 'node:os';
import { Diary } from './diary.ts';
import { LinkServer } from './link.ts';
import { SyncService } from './service.ts';
import { Settings } from './settings.ts';
import { WebServer } from './web.ts';

export interface Options {
  /** Where the diary and the settings are kept. */
  folder: string;
  /** The built app. */
  files: string;
  webPort: number;
  linkPort: number;
  hosts?: () => string[];
  lookAround?: number;
}

/** Puts the parts together. main.ts runs it for real, the tests with a folder of their own. */
export async function start(options: Options): Promise<{ close: () => Promise<void> }> {
  const { folder, files, webPort, linkPort } = options;
  const diary = await Diary.open(folder);
  const settings = await Settings.open(folder);
  const place = { name: computerName(), hosts: options.hosts ?? localAddresses };

  const sync = new SyncService(
    diary,
    settings,
    place,
    (notice) => web.tell(notice),
    options.lookAround,
  );
  const link = new LinkServer(settings.certificate, (channel) => sync.opened(channel));
  const { fingerprint } = link;
  const web = new WebServer({ diary, settings, sync, fingerprint, linkPort, files });

  await link.listen(linkPort);
  await web.listen(webPort);

  return {
    close: async () => {
      web.close();
      await link.close();
    },
  };
}

/** Wi-Fi and cable only: the virtual networks of other programs lead nowhere for a phone. */
function localAddresses(): string[] {
  return Object.entries(networkInterfaces())
    .filter(([name]) => /^en\d+$/.test(name))
    .flatMap(([, addresses]) => addresses ?? [])
    .filter(({ family, internal, address }) => {
      return family === 'IPv4' && !internal && !address.startsWith('169.254.');
    })
    .map(({ address }) => address);
}

function computerName(): string {
  try {
    return execFileSync('/usr/sbin/scutil', ['--get', 'ComputerName']).toString().trim() || 'Mac';
  } catch {
    return 'Mac';
  }
}
