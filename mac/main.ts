import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { start } from './program.ts';

const files = join(import.meta.dirname, '..', 'dist', 'feedme-mobile', 'browser');
const folder =
  process.env['FEEDME_FOLDER'] ??
  join(homedir(), 'Library', 'Application Support', 'FeedMe Mobile');
const webPort = Number(process.env['FEEDME_WEB_PORT'] ?? 6500);
const linkPort = Number(process.env['FEEDME_LINK_PORT'] ?? 6501);

if (!existsSync(join(files, 'index.html'))) {
  console.error('Még nincs lefordítva az app. Futtasd előbb: npm run build');
  process.exit(1);
}

try {
  await start({ folder, files, webPort, linkPort });
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'EADDRINUSE') throw error;
  console.error(`A ${webPort} vagy a ${linkPort} port foglalt. Talán már fut a FeedMe Mobile.`);
  process.exit(1);
}

console.log(`FeedMe Mobile a Macen: http://localhost:${webPort}`);
console.log(`Naplófájl: ${join(folder, 'naplo.json')}`);
