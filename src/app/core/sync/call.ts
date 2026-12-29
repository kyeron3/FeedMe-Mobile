import { MacAddress, macDescription } from './address';
import { Answerer, Refused, Wire } from './wire';

/** An open line to the Mac. */
export interface Call {
  wire: Wire;
  close(): void;
}

/** Above this much waiting to go out the browser may refuse more. */
const FULL = 4_000_000;

/**
 * Calls the Mac at the addresses given. The browser itself checks that whoever answers has the
 * certificate named in the address, and gives up otherwise.
 */
export async function call(
  address: MacAddress,
  timeout: number,
  answer: Answerer,
  lost: () => void,
): Promise<Call> {
  // No servers in between are named, so nothing leaves the local network.
  const peer = new RTCPeerConnection();
  const channel = peer.createDataChannel('feedme');
  channel.binaryType = 'arraybuffer';

  const waiting: Uint8Array<ArrayBuffer>[] = [];
  const flush = (): void => {
    while (waiting.length && channel.readyState === 'open' && channel.bufferedAmount < FULL)
      channel.send(waiting.shift()!);
  };
  channel.bufferedAmountLowThreshold = FULL / 4;
  channel.onbufferedamountlow = flush;

  const wire = new Wire((chunk) => {
    waiting.push(chunk);
    flush();
  }, answer);

  let over = false;
  let opened = false;
  const end = (): void => {
    if (over) return;
    over = true;
    wire.close();
    peer.close();
    if (opened) lost();
  };

  const ready = new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Refused('unreachable')), timeout);
    channel.onopen = () => {
      clearTimeout(timer);
      resolve();
    };
    const failed = (): void => {
      clearTimeout(timer);
      reject(new Refused('unreachable'));
      end();
    };
    channel.onclose = failed;
    peer.onconnectionstatechange = () => {
      if (['failed', 'disconnected', 'closed'].includes(peer.connectionState)) failed();
    };
  });
  channel.onmessage = ({ data }) => {
    try {
      wire.receive(new Uint8Array(data));
    } catch (error) {
      console.error(error);
      end();
    }
  };

  try {
    await peer.setLocalDescription(await peer.createOffer());
    await peer.setRemoteDescription({ type: 'answer', sdp: macDescription(address) });
    await ready;
    opened = true;
    return { wire, close: end };
  } catch (error) {
    // Handled here even if it was not the one that got us here.
    ready.catch(() => undefined);
    end();
    throw error;
  }
}
