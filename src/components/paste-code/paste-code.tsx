import { useState, type JSX } from "react";

interface PasteCodeProps {
  readonly label: string;
  readonly buttonLabel: string;
  onSubmit(code: string): void;
}

export function PasteCode({ label, buttonLabel, onSubmit }: PasteCodeProps): JSX.Element {
  const [code, setCode] = useState("");

  return (
    <form
      className="paste-code"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(code.trim());
      }}
    >
      <label>
        {label}
        <textarea rows={4} value={code} onChange={(event) => setCode(event.target.value)} />
      </label>
      <button type="submit" disabled={code.trim() === ""}>
        {buttonLabel}
      </button>
    </form>
  );
}
