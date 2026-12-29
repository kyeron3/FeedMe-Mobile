import 'fake-indexeddb/auto';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { appConfig } from './app.config';
import { Account } from './core/account/account';

describe('App', () => {
  it('asks for a name and a password first, then shows the shell', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: appConfig.providers,
    }).compileComponents();

    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('fm-sign-in')).toBeTruthy();
    expect(page.querySelector('main.content')).toBeNull();

    await TestBed.inject(Account).create('proba', 'csak-teszthez');
    await fixture.whenStable();

    expect(page.querySelector('fm-sign-in')).toBeNull();
    expect(page.querySelector('.brand .name')?.textContent).toContain('FeedMe');
    expect(page.querySelector('main.content')).toBeTruthy();
  });
});
