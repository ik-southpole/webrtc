import { z } from "zod";

const descriptionSchema = z.object({
  type: z.enum(["offer", "answer"]),
  sdp: z.string(),
});

// Deflate shrinks the SDP by about a third, which keeps the QR code small.
export async function encodeDescription(description: RTCSessionDescription): Promise<string> {
  const { type, sdp } = description;
  const compressed = new Blob([JSON.stringify({ type, sdp })])
    .stream()
    .pipeThrough(new CompressionStream("deflate-raw"));
  const bytes = new Uint8Array(await new Response(compressed).arrayBuffer());
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

export async function decodeDescription(code: string): Promise<RTCSessionDescriptionInit> {
  try {
    const binary = atob(code.trim());
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) {
      bytes[index] = binary.charCodeAt(index);
    }
    const decompressed = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    const json = await new Response(decompressed).text();
    return descriptionSchema.parse(JSON.parse(json));
  } catch {
    throw new Error("Invalid pairing code");
  }
}
