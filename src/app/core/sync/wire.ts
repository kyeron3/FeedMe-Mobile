/**
 * Questions and answers over a data channel. Either side can ask. FeedMe on the Mac speaks the
 * same language (Sync/Conversation.cs there), so a change here needs one there.
 */

/** Answers one question. What it throws goes back to the asker as the reason. */
export type Answerer = (type: string, body: never) => Promise<unknown>;

/** A refusal by the other side. `reason` is one of the short codes the two programs share. */
export class Refused extends Error {
  readonly reason: string;

  constructor(reason: string) {
    super(reason);
    this.name = 'Refused';
    this.reason = reason;
  }
}

interface Waiting {
  resolve: (value: never) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

/** Below what every browser passes on in one piece. The first byte tells whether more follows. */
const CHUNK = 16_000;
const MORE = 1;
const LAST = 0;

/** Several decades of meals. Anything bigger is not a diary. */
const MAX_MESSAGE = 64_000_000;

const ANSWER_MS = 20_000;

export class Wire {
  private readonly send: (chunk: Uint8Array<ArrayBuffer>) => void;
  private readonly answer: Answerer;
  private readonly waiting = new Map<number, Waiting>();
  private nextId = 1;
  private parts: Uint8Array[] = [];
  private received = 0;
  private closed = false;

  constructor(send: (chunk: Uint8Array<ArrayBuffer>) => void, answer: Answerer) {
    this.send = send;
    this.answer = answer;
  }

  ask<T>(type: string, body: unknown = {}, timeout = ANSWER_MS): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      if (this.closed) return reject(new Refused('lost'));

      const id = this.nextId++;
      const timer = setTimeout(() => {
        this.waiting.delete(id);
        reject(new Refused('timeout'));
      }, timeout);

      this.waiting.set(id, { resolve, reject, timer });
      this.write({ ask: id, type, body });
    });
  }

  receive(chunk: Uint8Array): void {
    this.received += chunk.length;
    if (this.received > MAX_MESSAGE) throw new Error('The message is too long.');

    this.parts.push(chunk.subarray(1));
    if (chunk[0] === MORE) return;

    const message = JSON.parse(new TextDecoder().decode(joined(this.parts)));
    this.parts = [];
    this.received = 0;

    if (message.ask) void this.reply(message);
    else this.settle(message);
  }

  /** The connection is gone: whoever is still waiting for an answer has to know. */
  close(): void {
    this.closed = true;
    for (const { reject, timer } of this.waiting.values()) {
      clearTimeout(timer);
      reject(new Refused('lost'));
    }
    this.waiting.clear();
  }

  private async reply(message: { ask: number; type: string; body: never }): Promise<void> {
    try {
      const body = (await this.answer(message.type, message.body)) ?? {};
      this.write({ to: message.ask, body });
    } catch (error) {
      if (!(error instanceof Refused)) console.error(error);
      this.write({ to: message.ask, refused: error instanceof Refused ? error.reason : 'failed' });
    }
  }

  private settle(message: { to: number; body: never; refused?: string }): void {
    const waiting = this.waiting.get(message.to);
    if (!waiting) return;

    this.waiting.delete(message.to);
    clearTimeout(waiting.timer);
    if (message.refused) waiting.reject(new Refused(message.refused));
    else waiting.resolve(message.body);
  }

  private write(message: unknown): void {
    if (this.closed) return;

    const bytes = new TextEncoder().encode(JSON.stringify(message));
    for (let from = 0; from < bytes.length; from += CHUNK) {
      const part = bytes.subarray(from, from + CHUNK);
      const chunk = new Uint8Array(part.length + 1);
      chunk[0] = from + CHUNK < bytes.length ? MORE : LAST;
      chunk.set(part, 1);
      this.send(chunk);
    }
  }
}

function joined(parts: Uint8Array[]): Uint8Array {
  const whole = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    whole.set(part, at);
    at += part.length;
  }
  return whole;
}
