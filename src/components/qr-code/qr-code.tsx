import QRCode from "qrcode";
import { useEffect, useState, type JSX } from "react";

interface QrCodeProps {
  readonly value: string;
}

export function QrCode({ value }: QrCodeProps): JSX.Element {
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    let active = true;
    async function render(): Promise<void> {
      const url = await QRCode.toDataURL(value, { errorCorrectionLevel: "M", margin: 2, width: 320 });
      if (active) {
        setSrc(url);
      }
    }
    void render();
    return () => {
      active = false;
    };
  }, [value]);

  if (src === undefined) {
    return <p>Generating QR code…</p>;
  }
  return <img className="qr-code" src={src} alt="Pairing QR code" />;
}
