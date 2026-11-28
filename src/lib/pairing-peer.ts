import { decodeDescription, encodeDescription } from "./description-code";

const ICE_SERVERS: RTCIceServer[] = [{ urls: "stun:stun.l.google.com:19302" }];
const CHANNEL_LABEL = "chat";
// ICE can report "failed" and still open the channel a moment later, so wait before giving up.
const FAIL_GRACE_MS = 5000;
// Mobile networks can stall STUN for many seconds; send whatever candidates are ready by then.
const GATHER_TIMEOUT_MS = 3000;

export interface PairingPeerParams {
  onOpen(): void;
  onMessage(text: string): void;
  onFail(): void;
}

// Wraps one RTCPeerConnection. Signaling is manual: each side copies the
// encoded description (with ICE candidates already gathered) to the other.
export class PairingPeer {
  private readonly connection = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  private channel?: RTCDataChannel;

  constructor(private readonly params: PairingPeerParams) {
    this.connection.addEventListener("connectionstatechange", () => {
      if (this.connection.connectionState === "failed") {
        setTimeout(() => this.reportUnopened(), FAIL_GRACE_MS);
      }
    });
  }

  async createOffer(): Promise<string> {
    this.attachChannel(this.connection.createDataChannel(CHANNEL_LABEL));
    const offer = await this.connection.createOffer();
    await this.connection.setLocalDescription(offer);
    return this.gatherLocalDescription();
  }

  async acceptOffer(code: string): Promise<string> {
    this.connection.addEventListener("datachannel", ({ channel }) => this.attachChannel(channel));
    await this.connection.setRemoteDescription(await decodeDescription(code));
    const answer = await this.connection.createAnswer();
    await this.connection.setLocalDescription(answer);
    return this.gatherLocalDescription();
  }

  async acceptAnswer(code: string): Promise<void> {
    // The answer was already applied, e.g. the same code was scanned or pasted twice.
    if (this.connection.signalingState !== "have-local-offer") {
      return;
    }
    await this.connection.setRemoteDescription(await decodeDescription(code));
  }

  send(text: string): void {
    this.channel?.send(text);
  }

  close(): void {
    this.connection.close();
  }

  private reportUnopened(): void {
    if (this.connection.connectionState === "failed" && this.channel?.readyState !== "open") {
      this.params.onFail();
    }
  }

  private attachChannel(channel: RTCDataChannel): void {
    this.channel = channel;
    channel.addEventListener("open", () => this.params.onOpen());
    channel.addEventListener("message", ({ data }) => {
      if (typeof data === "string") {
        this.params.onMessage(data);
      }
    });
  }

  private async gatherLocalDescription(): Promise<string> {
    if (this.connection.iceGatheringState !== "complete") {
      await new Promise<void>((resolve) => {
        const finish = (): void => {
          clearTimeout(timer);
          resolve();
        };
        const timer = setTimeout(finish, GATHER_TIMEOUT_MS);
        this.connection.addEventListener("icegatheringstatechange", () => {
          if (this.connection.iceGatheringState === "complete") {
            finish();
          }
        });
      });
    }
    const { localDescription } = this.connection;
    if (localDescription === null) {
      throw new Error("No local description");
    }
    return encodeDescription(localDescription);
  }
}
