import jsQR from "jsqr";
import { useEffect, useEffectEvent, useRef, useState, type JSX } from "react";

interface QrScannerProps {
  onScan(text: string): void;
  onCancel(): void;
}

function describeCameraError(cause: unknown): string {
  if (!window.isSecureContext) {
    return "Camera needs an HTTPS address. Open the GitHub Pages link instead.";
  }
  const name = cause instanceof Error ? cause.name : "unknown";
  return `Camera unavailable (${name}). Paste the code instead.`;
}

export function QrScanner({ onScan, onCancel }: QrScannerProps): JSX.Element {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string>();
  const handleScan = useEffectEvent((text: string) => onScan(text));

  useEffect(() => {
    const video = videoRef.current;
    if (video === null) {
      return;
    }
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    let stream: MediaStream | undefined;
    let frame = 0;
    let stopped = false;

    const scanFrame = (): void => {
      if (stopped || context === null) {
        return;
      }
      if (video.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);
        const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(data, width, height);
        if (code !== null) {
          handleScan(code.data);
          return;
        }
      }
      frame = requestAnimationFrame(scanFrame);
    };

    const start = async (): Promise<void> => {
      try {
        const media = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        stream = media;
        if (stopped) {
          for (const track of media.getTracks()) {
            track.stop();
          }
          return;
        }
        video.srcObject = media;
        await video.play();
      } catch (cause) {
        setError(describeCameraError(cause));
        return;
      }
      scanFrame();
    };

    void start();
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      for (const track of stream?.getTracks() ?? []) {
        track.stop();
      }
    };
  }, []);

  return (
    <div className="qr-scanner">
      <video ref={videoRef} muted playsInline />
      {error !== undefined && <p className="error" role="alert">{error}</p>}
      <button type="button" onClick={onCancel}>
        Cancel
      </button>
    </div>
  );
}
