import { createSocket, type RemoteInfo, type Socket } from 'node:dgram';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { RTCDataChannel, RTCPeerConnection } from 'werift';
import { ICE_USER, icePassword } from '../src/app/core/sync/address.ts';

const require = createRequire(import.meta.url);
const werift = require('werift') as typeof import('werift');

// A device does not say in advance which certificate it will come with, so there is nothing to
// compare it to here. It proves who it is with its key, as the first thing on the open channel
// (service.ts). The other direction is checked by the device: only this Mac has the certificate
// whose fingerprint was in the QR code.
const checks = require(
  join(dirname(require.resolve('werift')), 'transport', 'dtls-fingerprint.js'),
) as { verifyRemoteCertificateFingerprint: () => void };
checks.verifyRemoteCertificateFingerprint = () => undefined;

/** One device's open channel. */
export interface Channel {
  send(chunk: Uint8Array): void;
  close(): void;
}

export interface ChannelEvents {
  receive(chunk: Uint8Array): void;
  closed(): void;
}

interface Session {
  peer: RTCPeerConnection;
  port: number;
  lastSeen: number;
  events: ChannelEvents | null;
  links: Set<string>;
}

interface Link {
  session: Promise<Session>;
  socket: Socket;
}

/** Browsers check in every few seconds. Silence for this long means the app was closed. */
const SILENCE_MS = 15_000;

/** More than anyone has at home, and few enough that a stranger cannot fill the memory. */
const MAX_SESSIONS = 20;

/**
 * Waits for the devices on one UDP port of the local network.
 *
 * WebRTC normally starts with the two sides swapping descriptions of themselves over the internet.
 * Here the device has all it needs from the QR code and just calls, so the only thing the Mac
 * has to learn is the name the caller goes by in this connection. That is in its first packet; the
 * description it would have sent is put together from that, and from there on werift does the
 * rest on a port of its own, with the packets passed on to it.
 */
export class LinkServer {
  private readonly front = createSocket('udp4');
  private readonly links = new Map<string, Link>();
  private readonly sessions = new Map<string, Promise<Session>>();
  private readonly certificate: InstanceType<typeof werift.RTCCertificate>;
  private readonly opened: (channel: Channel) => ChannelEvents;
  private readonly sweep: NodeJS.Timeout;

  readonly fingerprint: string;

  constructor(
    keys: { privateKey: string; certificate: string },
    opened: (channel: Channel) => ChannelEvents,
  ) {
    // SHA-256 with an elliptic curve key, by the numbers TLS uses for them.
    const kind = { hash: 4, signature: 3 } as const;
    this.certificate = new werift.RTCCertificate(keys.privateKey, keys.certificate, kind);
    this.fingerprint = this.certificate
      .getFingerprints()
      .find(({ algorithm }) => algorithm.toLowerCase() === 'sha-256')!
      .value.replaceAll(':', '')
      .toLowerCase();

    this.opened = opened;
    this.front.on('message', (packet, from) => this.receive(packet, from));
    this.sweep = setInterval(() => void this.dropSilent(), 5_000);
    this.sweep.unref();
  }

  listen(port: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.front.once('error', reject);
      this.front.bind(port, () => {
        this.front.off('error', reject);
        this.front.on('error', (error) => console.error('Hálózati hiba:', error.message));
        resolve();
      });
    });
  }

  async close(): Promise<void> {
    clearInterval(this.sweep);
    for (const user of [...this.sessions.keys()]) await this.end(user);
    this.front.close();
  }

  private receive(packet: Buffer, from: RemoteInfo): void {
    const address = `${from.address}:${from.port}`;
    let link = this.links.get(address);

    if (!link) {
      const user = callerOf(packet);
      if (!user) return;

      let session = this.sessions.get(user);
      if (!session) {
        if (this.sessions.size >= MAX_SESSIONS) return;
        session = this.open(user);
        this.sessions.set(user, session);
        session.catch((error) => {
          console.error('A kapcsolat nem jött létre:', error);
          this.sessions.delete(user);
          this.dropLink(address);
        });
      }

      const socket = createSocket('udp4');
      socket.on('message', (answer) => this.front.send(answer, from.port, from.address));
      socket.on('error', () => undefined);
      socket.bind(0, '127.0.0.1');
      link = { session, socket };
      this.links.set(address, link);
      session.then((s) => s.links.add(address)).catch(() => undefined);
    }

    const { session, socket } = link;
    session
      .then((s) => {
        s.lastSeen = Date.now();
        if (this.links.has(address)) socket.send(packet, s.port, '127.0.0.1');
      })
      .catch(() => undefined);
  }

  private async open(user: string): Promise<Session> {
    const peer = new werift.RTCPeerConnection({
      certificates: [this.certificate],
      iceLite: true,
      // Nothing outside is asked for anything: not even for this Mac's address on the internet.
      iceServers: [],
      iceUseDefaultStunServer: false,
      iceUseIpv6: false,
      iceInterfaceAddresses: { udp4: '127.0.0.1' },
      iceAdditionalHostAddresses: ['127.0.0.1'],
    });

    await peer.setRemoteDescription({ type: 'offer', sdp: descriptionOf(user) });

    const ice = peer.iceTransports[0].connection;
    ice.localUsername = ICE_USER;
    ice.localPassword = icePassword(this.fingerprint);

    await peer.setLocalDescription(await peer.createAnswer());

    const candidate = ice.localCandidates.find(({ host }) => host === '127.0.0.1');
    if (!candidate) throw new Error('No local port.');

    const session: Session = {
      peer,
      port: candidate.port,
      lastSeen: Date.now(),
      events: null,
      links: new Set(),
    };

    peer.onDataChannel.subscribe((channel) => this.attach(user, session, channel));
    peer.connectionStateChange.subscribe((state) => {
      if (state === 'failed' || state === 'closed') void this.end(user);
    });

    return session;
  }

  private attach(user: string, session: Session, channel: RTCDataChannel): void {
    if (session.events) return;

    const events = this.opened({
      send: (chunk) => {
        if (channel.readyState === 'open') channel.send(Buffer.from(chunk));
      },
      close: () => void this.end(user),
    });
    session.events = events;

    channel.onMessage.subscribe((message) => {
      try {
        events.receive(typeof message === 'string' ? Buffer.from(message) : message);
      } catch (error) {
        console.error('Érthetetlen üzenet, bontom a kapcsolatot:', error);
        void this.end(user);
      }
    });
  }

  private async end(user: string): Promise<void> {
    const opening = this.sessions.get(user);
    if (!opening) return;
    this.sessions.delete(user);

    const session = await opening.catch(() => null);
    if (!session) return;

    session.events?.closed();
    await session.peer.close().catch(() => undefined);
    for (const address of session.links) this.dropLink(address);
  }

  private dropLink(address: string): void {
    const link = this.links.get(address);
    this.links.delete(address);
    link?.socket.close();
  }

  private async dropSilent(): Promise<void> {
    for (const [user, opening] of [...this.sessions]) {
      const session = await opening.catch(() => null);
      if (session && Date.now() - session.lastSeen > SILENCE_MS) await this.end(user);
    }
  }
}

/**
 * The caller's name from the first packet of a connection (a STUN request, RFC 8489), or null when
 * the packet is anything else. The name is in the USERNAME attribute, after this side's own.
 */
function callerOf(packet: Buffer): string | null {
  const isRequest = packet.length >= 20 && packet.readUInt16BE(0) === 0x0001;
  if (!isRequest || packet.readUInt32BE(4) !== 0x2112a442) return null;

  for (let at = 20; at + 4 <= packet.length;) {
    const [type, length] = [packet.readUInt16BE(at), packet.readUInt16BE(at + 2)];
    if (type === 0x0006) {
      const [own, caller] = packet.toString('latin1', at + 4, at + 4 + length).split(':');
      return own === ICE_USER && /^[\w+/]{4,256}$/.test(caller ?? '') ? caller : null;
    }
    at += 4 + length + ((4 - (length % 4)) % 4);
  }

  return null;
}

/** What the device would have said about itself. The two made up values are never looked at. */
function descriptionOf(user: string): string {
  return [
    'v=0',
    'o=- 1 1 IN IP4 127.0.0.1',
    's=-',
    't=0 0',
    'a=group:BUNDLE 0',
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
    'c=IN IP4 0.0.0.0',
    `a=ice-ufrag:${user}`,
    `a=ice-pwd:${'x'.repeat(24)}`,
    `a=fingerprint:sha-256 ${Array(32).fill('00').join(':')}`,
    'a=setup:active',
    'a=mid:0',
    'a=sctp-port:5000',
    'a=max-message-size:65536',
    '',
  ].join('\r\n');
}
