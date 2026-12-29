import { Component, computed, inject, LOCALE_ID, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { fromText } from '../../../core/sync/address';
import { MacLink } from '../../../core/sync/mac-link';
import { ConfirmDialog, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog';
import { QrScanner } from '../qr-scanner/qr-scanner';
import { reasonOf, when } from '../sync-texts';

/** The phone's half: pairing with the Mac once, and the Export button from then on. */
@Component({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    QrScanner,
  ],
  selector: 'fm-device-side',
  styleUrl: '../sync.scss',
  templateUrl: './device-side.html',
})
export class DeviceSide {
  private readonly link = inject(MacLink);
  private readonly dialog = inject(MatDialog);
  private readonly locale = inject(LOCALE_ID);

  protected readonly mac = this.link.mac;
  protected readonly state = this.link.state;

  protected readonly scanning = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly done = signal<string | null>(null);

  protected readonly name = new FormControl(deviceName(), {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(40)],
  });

  protected readonly lastSync = computed(() => {
    const time = this.mac()?.lastSync;
    return time ? `Utolsó szinkron: ${when(time, this.locale)}` : 'Még nem volt szinkron.';
  });

  protected scan(): void {
    this.error.set(null);
    this.done.set(null);
    this.scanning.set(true);
  }

  protected read(text: string): void {
    this.scanning.set(false);

    const invitation = fromText(text);
    if (!invitation) {
      this.error.set('Ez nem a FeedMe QR-kódja. Azt olvasd be, amit a Mac mutat.');
      return;
    }

    void this.work(async () => {
      await this.link.pair(invitation, this.name.value.trim() || deviceName());
      return 'Összekapcsolva. Az Export gombbal küldheted át a naplót.';
    });
  }

  protected export(): void {
    void this.work(async () => {
      const saved = await this.link.export();
      return saved ? 'Kész, az új adatok átmentek a Macre.' : 'Kész, a Macen már minden megvolt.';
    });
  }

  protected unpair(): void {
    const data: ConfirmDialogData = {
      title: 'Leválasztod a Macről?',
      message: 'A napló ezen a készüléken megmarad. Később új QR-kóddal kapcsolhatod össze újra.',
      confirmLabel: 'Leválasztás',
      destructive: true,
    };

    this.dialog
      .open(ConfirmDialog, { data, width: '420px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed !== true) return;
        this.done.set(null);
        this.link.unpair();
      });
  }

  private async work(job: () => Promise<string>): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set(null);
    this.done.set(null);

    try {
      this.done.set(await job());
    } catch (error) {
      this.error.set(reasonOf(error));
    } finally {
      this.busy.set(false);
    }
  }
}

/** What the Mac's list will call this device, unless the user types something better. */
function deviceName(): string {
  if (/iPhone/.test(navigator.userAgent)) return 'iPhone';
  // An iPad introduces itself as a Mac, but no Mac has a touch screen.
  if (
    /iPad/.test(navigator.userAgent) ||
    (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  )
    return 'iPad';
  return 'Telefon';
}
