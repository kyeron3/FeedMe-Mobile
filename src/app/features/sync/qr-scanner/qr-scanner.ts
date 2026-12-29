import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import decodeQR from 'qr/decode.js';

/** Between two looks at the picture. Often enough to feel instant, and the phone stays cool. */
const LOOK_MS = 120;

/** The picture is made this small first: plenty for a QR code, and quick to go through. */
const SIDE = 720;

/**
 * Reads a QR code with the camera. A photo of the code does as well, for when the camera was
 * not allowed or does not start.
 */
@Component({
  imports: [MatButtonModule, MatIconModule],
  selector: 'fm-qr-scanner',
  styleUrl: './qr-scanner.scss',
  templateUrl: './qr-scanner.html',
})
export class QrScanner {
  readonly found = output<string>();
  readonly cancelled = output<void>();

  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');

  protected readonly problem = signal<string | null>(null);

  private readonly canvas = document.createElement('canvas');
  private stream: MediaStream | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private over = false;

  constructor() {
    afterNextRender(() => void this.start());
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected async fromPhoto(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();

      // Whole first, then closer: on a photo from across the desk the code is a small part of it.
      for (const zoom of [1, 1.6, 2.5]) {
        const text = this.look(image, image.naturalWidth, image.naturalHeight, SIDE * 2, zoom);
        if (text) return this.done(text);
      }
      this.problem.set('Ezen a képen nem találok QR-kódot. Fotózd le közelebbről.');
    } catch {
      this.problem.set('Ezt a képet nem tudom megnyitni.');
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  private async start(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      // Closed while the question about the camera was still on screen.
      if (this.over) return stream.getTracks().forEach((track) => track.stop());

      this.stream = stream;
      const video = this.video().nativeElement;
      video.srcObject = stream;
      await video.play();
      this.watch();
    } catch (error) {
      if (this.over) return;
      const refused = error instanceof DOMException && error.name === 'NotAllowedError';
      this.problem.set(
        refused
          ? 'A kamera nincs engedélyezve. Fotózd le inkább a kódot.'
          : 'A kamera nem indult el. Fotózd le inkább a kódot.',
      );
    }
  }

  private watch(): void {
    if (this.over) return;

    const video = this.video().nativeElement;
    const text = video.videoWidth
      ? this.look(video, video.videoWidth, video.videoHeight, SIDE, 1)
      : null;
    if (text) this.done(text);
    else this.timer = setTimeout(() => this.watch(), LOOK_MS);
  }

  /** The code in the middle square of the picture, or null. */
  private look(
    source: CanvasImageSource,
    width: number,
    height: number,
    side: number,
    zoom: number,
  ): string | null {
    // A photo is read whole, a camera picture by its middle, which is what the screen shows.
    const cut =
      (zoom === 1 && source instanceof HTMLImageElement
        ? Math.max(width, height)
        : Math.min(width, height)) / (zoom === 1 ? 1 : zoom);
    this.canvas.width = this.canvas.height = side;

    const context = this.canvas.getContext('2d', { willReadFrequently: true })!;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, side, side);
    const scale = side / cut;
    context.drawImage(
      source,
      (side - width * scale) / 2,
      (side - height * scale) / 2,
      width * scale,
      height * scale,
    );

    try {
      return decodeQR(context.getImageData(0, 0, side, side));
    } catch {
      // Nothing to read in this one.
      return null;
    }
  }

  private done(text: string): void {
    this.stop();
    this.found.emit(text);
  }

  private stop(): void {
    this.over = true;
    clearTimeout(this.timer);
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
  }
}
