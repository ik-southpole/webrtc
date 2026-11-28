import type { JSX } from "react";
import { QrCode } from "../qr-code";

interface CodeBoxProps {
  readonly label: string;
  readonly value: string;
}

export function CodeBox({ label, value }: CodeBoxProps): JSX.Element {
  return (
    <div className="code-box">
      <p>{label}</p>
      <QrCode value={value} />
      <details>
        <summary>Show as text</summary>
        <textarea readOnly rows={4} value={value} onFocus={(event) => event.target.select()} />
        <button type="button" onClick={() => navigator.clipboard.writeText(value)}>
          Copy code
        </button>
      </details>
    </div>
  );
}
