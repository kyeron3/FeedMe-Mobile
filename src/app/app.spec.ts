import 'fake-indexeddb/auto';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { appConfig } from './app.config';

describe('App', () => {
  it('renders the shell without asking for a sign-in', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: appConfig.providers,
    }).compileComponents();

    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('.brand .name')?.textContent).toContain('FeedMe');
    expect(page.querySelector('main.content')).toBeTruthy();
    expect(page.textContent).not.toContain('Belépés');
  });
});
