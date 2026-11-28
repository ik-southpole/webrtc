import { useState, type JSX } from "react";
import { MessageAuthor, type ChatMessage } from "../../use-pairing";

interface ChatProps {
  readonly messages: readonly ChatMessage[];
  onSend(text: string): void;
}

export function Chat({ messages, onSend }: ChatProps): JSX.Element {
  const [draft, setDraft] = useState("");

  return (
    <section className="chat">
      <ul className="messages">
        {messages.map((message, index) => (
          <li key={index} className={message.author === MessageAuthor.Me ? "message mine" : "message theirs"}>
            {message.text}
          </li>
        ))}
      </ul>
      <form
        className="chat-form"
        onSubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (text === "") {
            return;
          }
          onSend(text);
          setDraft("");
        }}
      >
        <input value={draft} placeholder="Type a message" onChange={(event) => setDraft(event.target.value)} />
        <button type="submit">Send</button>
      </form>
    </section>
  );
}
