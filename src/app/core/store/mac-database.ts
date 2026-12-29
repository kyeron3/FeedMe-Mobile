import { askMacProgram } from '../mac/mac-program';
import { Snapshot } from './local-database';
import { Changes } from './records';

/** Stands in for LocalDatabase on the Mac: the records are in the Mac program's file. */
export class MacDatabase {
  readAll(): Promise<Snapshot> {
    return askMacProgram<Snapshot>('GET', 'records');
  }

  async write(changes: Changes): Promise<void> {
    await askMacProgram('POST', 'records', changes);
  }
}
