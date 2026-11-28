import { useState, type JSX } from "react";
import { Chat } from "./components/chat";
import { CodeBox } from "./components/code-box";
import { PasteCode } from "./components/paste-code";
import { QrScanner } from "./components/qr-scanner";
import { PairingStatus, usePairing } from "./use-pairing";

export default function App(): JSX.Element {
  const { status, code, messages, error, host, join, connect, send, reset } = usePairing();
  const [scanning, setScanning] = useState(false);

  function handleReset(): void {
    setScanning(false);
    reset();
  }

  return (
    <main className="app">
      <h1>Device pairing</h1>

      {status === PairingStatus.Idle && (
        <>
          <button type="button" onClick={host}>
            Host a pairing
          </button>
          {scanning ? (
            <QrScanner
              onScan={(text) => {
                setScanning(false);
                void join(text);
              }}
              onCancel={() => setScanning(false)}
            />
          ) : (
            <button type="button" onClick={() => setScanning(true)}>
              Scan the host's QR code
            </button>
          )}
          <PasteCode label="Or paste the code from the host device" buttonLabel="Join" onSubmit={join} />
        </>
      )}

      {status === PairingStatus.Hosting && code === "" && <p>Preparing code…</p>}

      {status === PairingStatus.Hosting && code !== "" && (
        <>
          <CodeBox label="Have the other device scan this code" value={code} />
          {scanning ? (
            <QrScanner
              onScan={(text) => {
                setScanning(false);
                void connect(text);
              }}
              onCancel={() => setScanning(false)}
            />
          ) : (
            <button type="button" onClick={() => setScanning(true)}>
              Scan the other device's answer
            </button>
          )}
          <PasteCode label="Or paste the code the other device sends back" buttonLabel="Connect" onSubmit={connect} />
        </>
      )}

      {status === PairingStatus.Answering && code === "" && <p>Preparing code…</p>}

      {status === PairingStatus.Answering && code !== "" && (
        <>
          <CodeBox label="Have the host device scan this code" value={code} />
          <p>Waiting for the host to connect…</p>
        </>
      )}

      {status === PairingStatus.Connected && <Chat messages={messages} onSend={send} />}

      {error !== undefined && <p className="error" role="alert">{error}</p>}

      {status !== PairingStatus.Idle && (
        <button type="button" onClick={handleReset}>
          Start over
        </button>
      )}
    </main>
  );
}
