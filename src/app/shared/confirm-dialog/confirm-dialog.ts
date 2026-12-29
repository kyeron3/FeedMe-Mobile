import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Colours the confirm button as a warning. Use for anything that removes data. */
  destructive?: boolean;
}

/**
 * Generic yes/no dialog. Closes with true when confirmed, and with false or undefined
 * otherwise - so callers should treat anything but true as a cancel.
 */
@Component({
  imports: [MatButtonModule, MatDialogModule],
  selector: 'fm-confirm-dialog',
  styleUrl: './confirm-dialog.scss',
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  protected readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
}
