import { Component } from '@angular/core';
import { onMac } from '../../core/mac/mac-program';
import { DeviceSide } from './device-side/device-side';
import { MacSide } from './mac-side/mac-side';

/** Moving the diary between the phone and the Mac. Each of them sees its own half of it. */
@Component({
  imports: [DeviceSide, MacSide],
  selector: 'fm-sync',
  template: `
    @if (onMac) {
      <fm-mac-side />
    } @else {
      <fm-device-side />
    }
  `,
})
export class Sync {
  protected readonly onMac = onMac();
}
