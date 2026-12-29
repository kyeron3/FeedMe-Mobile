import { Component, computed, DestroyRef, effect, inject, LOCALE_ID, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { DomSanitizer } from '@angular/platform-browser';
import encodeQR from 'qr';
import { MacSync, ShownInvitation } from '../../../core/sync/mac-sync';
import { DeviceView, SyncResult } from '../../../core/sync/messages';
import { Notifications } from '../../../core/notifications/notifications';
import { ConfirmDialog, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog';
import { reasonOf, when } from '../sync-texts';

/** The Mac's half: the devices that belong to it, the QR code for a new one, and the button. */
@Component({
  imports: [MatButtonModule, MatIconModule, MatProgressBarModule],
  selector: 'fm-mac-side',
  styleUrl: '../sync.scss',
  templateUrl: './mac-side.html',
})
export class MacSide {
  private readonly sync = inject(MacSync);
  private readonly dialog = inject(MatDialog);
  private readonly notifications = inject(Notifications);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly locale = inject(LOCALE_ID);

  protected readonly running = this.sync.running;
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  private readonly results = signal<SyncResult[]>([]);

  private readonly invitation = signal<ShownInvitation | null>(null);
  /** The devices there were when the QR code was put up. One more means it has done its job. */
  private before: DeviceView[] = [];
  private readonly now = signal(Date.now());

  protected readonly devices = computed(() =>
    this.sync.devices().map((device) => {
      const result = this.results().find(({ id }) => id === device.id);
      return { ...device, state: this.stateOf(device), result: result ? resultText(result) : null };
    }),
  );

  protected readonly qr = computed(() => {
    const shown = this.invitation();
    if (!shown) return null;
    // Made here from a text of capitals and digits; nothing in it comes from outside.
    return this.sanitizer.bypassSecurityTrustHtml(
      encodeQR(shown.text, 'svg', { ecc: 'medium', border: 3 }),
    );
  });

  /** "4:05" */
  protected readonly timeLeft = computed(() => {
    const seconds = Math.max(0, Math.ceil(((this.invitation()?.until ?? 0) - this.now()) / 1000));
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  });

  constructor() {
    const clock = setInterval(() => {
      this.now.set(Date.now());
      if ((this.invitation()?.until ?? Infinity) <= Date.now()) this.invitation.set(null);
    }, 1_000);
    inject(DestroyRef).onDestroy(() => clearInterval(clock));

    effect(() => {
      const added = this.sync
        .devices()
        .find(
          ({ id, online }) => online && !this.before.some((old) => old.id === id && old.online),
        );
      if (!added || !this.invitation()) return;

      this.invitation.set(null);
      this.notifications.success(`Összekapcsolva: ${added.name}`);
    });
  }

  protected async syncAll(): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set(null);
    this.results.set([]);

    try {
      this.results.set(await this.sync.syncAll());
    } catch (error) {
      this.error.set(reasonOf(error));
    } finally {
      this.busy.set(false);
    }
  }

  protected async addDevice(): Promise<void> {
    this.error.set(null);
    try {
      this.before = this.sync.devices();
      this.invitation.set(await this.sync.invite());
      this.now.set(Date.now());
    } catch (error) {
      this.error.set(reasonOf(error));
    }
  }

  protected closeQr(): void {
    this.invitation.set(null);
  }

  protected remove(device: DeviceView): void {
    const data: ConfirmDialogData = {
      title: 'Eltávolítod a készüléket?',
      message: `${device.name} többet nem tud adatot küldeni ide, amíg újra össze nem kapcsolod. A napló mindkét helyen megmarad.`,
      confirmLabel: 'Eltávolítás',
      destructive: true,
    };

    this.dialog
      .open(ConfirmDialog, { data, width: '420px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true)
          this.sync.forget(device.id).catch((error) => this.error.set(reasonOf(error)));
      });
  }

  private stateOf({ online, lastSync }: DeviceView): string {
    const last = lastSync
      ? `utolsó szinkron: ${when(lastSync, this.locale)}`
      : 'még nem volt szinkron';
    return online ? `Elérhető, ${last}` : `Most nem érhető el, ${last}`;
  }
}

function resultText({ outcome, toMac, toDevice }: SyncResult): { ok: boolean; text: string } {
  if (outcome === 'missing')
    return { ok: false, text: 'Nem találtam meg. Nyisd meg rajta a FeedMe-t ugyanezen a Wi-Fin.' };
  if (outcome === 'failed')
    return { ok: false, text: 'Megszakadt a kapcsolat. Nyomd meg újra a Szinkront.' };
  if (toMac + toDevice === 0) return { ok: true, text: 'Kész, nem volt új adat.' };
  if (toDevice === 0) return { ok: true, text: 'Kész, az új adatok átjöttek a Macre.' };
  if (toMac === 0) return { ok: true, text: 'Kész, az új adatok átmentek a készülékre.' };
  return { ok: true, text: 'Kész, mindkét irányba átmentek az új adatok.' };
}
