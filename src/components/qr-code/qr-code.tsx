import QRCode from "qrcode";
import { useEffect, useState, type JSX } from "react";

interface QrCodeProps {
  readonly value: string;
}

export function QrCode({ value }: QrCodeProps): JSX.Element {
  const [svg, setSvg] = useState<string>();

  useEffect(() => {
    let active = true;
    async function render(): Promise<void> {
      const markup = await QRCode.toString(value, { type: "svg", errorCorrectionLevel: "M", margin: 2 });
      if (active) {
        setSvg(markup);
      }
    }
    void render();
    return () => {
      active = false;
    };
  }, [value]);

  if (svg === undefined) {
    return <p>Generating QR code…</p>;
  }
  return (
    <div className="qr-code" role="img" aria-label="Pairing QR code" dangerouslySetInnerHTML={{ __html: svg }} />
  );
}
