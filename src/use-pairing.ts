import { useEffect, useRef, useState } from "react";
import { PairingPeer } from "./lib/pairing-peer";

export enum PairingStatus {
  Idle = "idle",
  Hosting = "hosting",
  Answering = "answering",
  Connected = "connected",
}

export enum MessageAuthor {
  Me = "me",
  Peer = "peer",
}

export interface ChatMessage {
  readonly author: MessageAuthor;
  readonly text: string;
}

export interface UsePairingResult {
  readonly status: PairingStatus;
  readonly code: string;
  readonly messages: readonly ChatMessage[];
  readonly error?: string;
  host(): Promise<void>;
  join(offerCode: string): Promise<void>;
  connect(answerCode: string): Promise<void>;
  send(text: string): void;
  reset(): void;
}

export function usePairing(): UsePairingResult {
  const [status, setStatus] = useState(PairingStatus.Idle);
  const [code, setCode] = useState("");
  const [messages, setMessages] = useState<readonly ChatMessage[]>([]);
  const [error, setError] = useState<string>();
  const peerRef = useRef<PairingPeer | undefined>(undefined);

  useEffect(() => () => peerRef.current?.close(), []);

  function reset(): void {
    peerRef.current?.close();
    peerRef.current = undefined;
    setStatus(PairingStatus.Idle);
    setCode("");
    setMessages([]);
    setError(undefined);
  }

  function createPeer(): PairingPeer {
    reset();
    const peer = new PairingPeer({
      onOpen() {
        setStatus(PairingStatus.Connected);
      },
      onMessage(text) {
        setMessages((previous) => [...previous, { author: MessageAuthor.Peer, text }]);
      },
      onFail() {
        setError("Could not connect to the other device. Start over and try again.");
      },
    });
    peerRef.current = peer;
    return peer;
  }

  async function run(action: () => Promise<void>): Promise<void> {
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  async function host(): Promise<void> {
    const peer = createPeer();
    setStatus(PairingStatus.Hosting);
    await run(async () => setCode(await peer.createOffer()));
  }

  async function join(offerCode: string): Promise<void> {
    const peer = createPeer();
    setStatus(PairingStatus.Answering);
    await run(async () => setCode(await peer.acceptOffer(offerCode)));
  }

  async function connect(answerCode: string): Promise<void> {
    const peer = peerRef.current;
    if (peer === undefined) {
      return;
    }
    await run(() => peer.acceptAnswer(answerCode));
  }

  function send(text: string): void {
    peerRef.current?.send(text);
    setMessages((previous) => [...previous, { author: MessageAuthor.Me, text }]);
  }

  return { status, code, messages, error, host, join, connect, send, reset };
}
