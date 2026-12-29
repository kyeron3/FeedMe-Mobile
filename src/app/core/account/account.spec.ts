import { Account } from './account';

const OLD = {
  username: 'Proba',
  salt: '00112233445566778899aabbccddeeff',
  hash: '3aa9cf1314f0a6010f5b71b2f5702b5f3ef2e71d1552ec3dc8a4dcf3be2aa5dd',
  rounds: 1000,
};

describe('Account', () => {
  beforeEach(() => localStorage.clear());

  it('keeps the name and lets in with the right password only', async () => {
    const first = new Account();
    expect(first.state()).toBe('none');
    await first.create(' Proba ', 'árvíztűrő-teszt');
    expect(first.state()).toBe('signed-in');

    // The app closed and opened again: still signed in.
    expect(new Account().state()).toBe('signed-in');

    localStorage.removeItem('feedme.signed-in');
    const later = new Account();
    expect(later.state()).toBe('signed-out');
    expect(later.username()).toBe('Proba');
    expect(await later.signIn('Proba', 'másik-teszt')).toBe(false);
    expect(await later.signIn('Valaki', 'árvíztűrő-teszt')).toBe(false);
    expect(later.state()).toBe('signed-out');
    expect(await later.signIn('proba', 'árvíztűrő-teszt')).toBe(true);
    expect(later.state()).toBe('signed-in');
  });

  it('does not keep the password itself', async () => {
    await new Account().create('Proba', 'csak-teszthez');
    expect(localStorage.getItem('feedme.account')).not.toContain('csak-teszthez');
  });

  it("takes over the same account from the Mac, and nobody else's", async () => {
    const mac = new Account();
    await mac.create('Proba', 'maces-teszt');
    const record = mac.record!;
    localStorage.clear();

    // A new device is let in with it straight away.
    const joined = new Account();
    joined.adopt(record);
    expect(joined.state()).toBe('signed-in');
    expect(await joined.signIn('proba', 'maces-teszt')).toBe(true);

    expect(await joined.changePassword('rossz-teszt', 'uj-teszt')).toBe(false);
    expect(await joined.changePassword('maces-teszt', 'uj-teszt')).toBe(true);
    expect(joined.record!.changed).toBeGreaterThan(record.changed);

    joined.adopt({ ...record, username: 'Valaki' });
    expect(joined.username()).toBe('Proba');
    expect(await joined.signIn('Proba', 'uj-teszt')).toBe(true);
  });

  it('still knows an account from before the accounts were shared', async () => {
    // What the first version kept for "Proba" and "csak-teszthez", with fewer rounds.
    localStorage.setItem('feedme.account', JSON.stringify(OLD));
    const account = new Account();
    expect(account.state()).toBe('signed-out');
    expect(account.record!.changed).toBe(1);
    expect(await account.signIn('Proba', 'csak-teszthez')).toBe(true);
  });
});
