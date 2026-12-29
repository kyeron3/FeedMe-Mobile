import { DeviceAccount } from './device-account';

describe('DeviceAccount', () => {
  beforeEach(() => localStorage.clear());

  it('keeps the name and lets in with the right password only', async () => {
    const first = new DeviceAccount();
    expect(first.state()).toBe('none');
    await first.create(' Proba ', 'árvíztűrő-teszt');
    expect(first.state()).toBe('signed-in');

    // The app closed and opened again: still signed in.
    expect(new DeviceAccount().state()).toBe('signed-in');

    localStorage.removeItem('feedme.signed-in');
    const later = new DeviceAccount();
    expect(later.state()).toBe('signed-out');
    expect(later.username()).toBe('Proba');
    expect(await later.signIn('Proba', 'másik-teszt')).toBe(false);
    expect(await later.signIn('Valaki', 'árvíztűrő-teszt')).toBe(false);
    expect(later.state()).toBe('signed-out');
    expect(await later.signIn('proba', 'árvíztűrő-teszt')).toBe(true);
    expect(later.state()).toBe('signed-in');
  });

  it('does not keep the password itself', async () => {
    await new DeviceAccount().create('Proba', 'csak-teszthez');
    expect(localStorage.getItem('feedme.account')).not.toContain('csak-teszthez');
  });
});
