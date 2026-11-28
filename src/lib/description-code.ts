import { z } from "zod";

const descriptionSchema = z.object({
  type: z.enum(["offer", "answer"]),
  sdp: z.string(),
});

export function encodeDescription(description: RTCSessionDescription): string {
  const { type, sdp } = description;
  return btoa(JSON.stringify({ type, sdp }));
}

export function decodeDescription(code: string): RTCSessionDescriptionInit {
  try {
    return descriptionSchema.parse(JSON.parse(atob(code.trim())));
  } catch {
    throw new Error("Invalid pairing code");
  }
}
