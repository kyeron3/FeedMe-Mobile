/**
 * How a device reaches the Mac without anything on the internet in between. Runs in the app and in
 * the Mac program (mac/), so it imports nothing.
 *
 * Two browsers normally swap a description of themselves through a server first. Here the Mac's
 * half never changes - a fixed port and a fixed certificate - so the device can write it down
 * itself from what the QR code said, and simply call.
 */

export interface MacAddress {
  /** SHA-256 of the Mac's certificate, in hex. Only the real Mac can answer to it. */
  fingerprint: string;
  port: number;
  /** The Mac's addresses on the local network, the likeliest first. */
  hosts: string[];
}

export interface Invitation extends MacAddress {
  /** Good for one pairing, for a few minutes. */
  code: string;
}

export const ICE_USER = 'feedme';

/** Not a secret, only a value both sides can work out. The key exchanged at pairing is the secret. */
export const icePassword = (fingerprint: string): string => fingerprint.slice(0, 24);

const PREFIX = 'FEEDME1';

/** Capitals, digits and a few signs only: a QR code stores those in half the space. */
export function toText({ fingerprint, port, hosts, code }: Invitation): string {
  return [PREFIX, fingerprint, port, hosts.join('+'), code].join('/').toUpperCase();
}

export function fromText(text: string): Invitation | null {
  const match =
    /^FEEDME1\/([0-9A-F]{64})\/(\d{2,5})\/(\d+(?:\.\d+){3}(?:\+\d+(?:\.\d+){3})*)\/([0-9A-F]{32})$/i.exec(
      text.trim(),
    );
  if (!match) return null;

  const [, fingerprint, port, hosts, code] = match;
  return {
    fingerprint: fingerprint.toLowerCase(),
    port: Number(port),
    hosts: hosts.split('+'),
    code: code.toLowerCase(),
  };
}

/** Every address of the networks the Mac was last seen on: the router may have given it a new one. */
export function neighbours(hosts: string[]): string[] {
  const networks = new Set(hosts.map((host) => host.slice(0, host.lastIndexOf('.'))));
  return [...networks].flatMap((network) =>
    Array.from({ length: 254 }, (_, i) => `${network}.${i + 1}`),
  );
}

/** The Mac's half of the description, as if it had sent it. */
export function macDescription({ fingerprint, port, hosts }: MacAddress): string {
  const lines = [
    'v=0',
    'o=- 1 1 IN IP4 0.0.0.0',
    's=-',
    't=0 0',
    'a=group:BUNDLE 0',
    'a=ice-lite',
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
    'c=IN IP4 0.0.0.0',
    'a=mid:0',
    `a=ice-ufrag:${ICE_USER}`,
    `a=ice-pwd:${icePassword(fingerprint)}`,
    `a=fingerprint:sha-256 ${fingerprint.toUpperCase().match(/../g)!.join(':')}`,
    'a=setup:passive',
    'a=sctp-port:5000',
    'a=max-message-size:65536',
    ...hosts.map(
      (host, i) => `a=candidate:${i + 1} 1 udp ${2113937151 - i * 256} ${host} ${port} typ host`,
    ),
    'a=end-of-candidates',
  ];
  return lines.join('\r\n') + '\r\n';
}
