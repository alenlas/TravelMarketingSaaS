"use client";

import { useState, useTransition } from "react";

export type ChatMessageView = {
  id: string;
  role: string;
  sender?: string | null;
  message: string;
  createdAt: string;
};

type Props = {
  tourId: string;
  initialMessages: ChatMessageView[];
};

export function ChatPanel({ tourId, initialMessages }: Props) {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim()) return;
    startTransition(async () => {
      try {
        const response = await fetch(`/api/tours/${tourId}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: input.trim() }),
        });
        if (!response.ok) {
          throw new Error("Nachricht konnte nicht gespeichert werden.");
        }
        const data = (await response.json()) as { messages: ChatMessageView[] };
        setMessages(data.messages);
        setInput("");
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unbekannter Fehler beim Senden.");
      }
    });
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm">
      <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Feintuning</p>
      <h3 className="mt-1 text-lg font-semibold text-slate-900">Chat mit KI-Coach (Demo)</h3>

      <div className="mt-4 flex max-h-72 flex-col gap-3 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <p className="text-sm text-slate-500">
            Noch keine Konversation – gib einen Wunsch ein, z. B. “Emotionaler schreiben”.
          </p>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
              message.role.toUpperCase() === "USER"
                ? "self-end bg-slate-900 text-white"
                : "self-start bg-slate-100 text-slate-800"
            }`}
          >
            {message.message}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <textarea
          className="min-h-[90px] w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 shadow-sm focus:border-slate-900 focus:outline-none"
          placeholder="Wünsche an Texte oder Bild hier eingeben …"
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Sende..." : "Senden"}
        </button>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </form>
    </section>
  );
}

