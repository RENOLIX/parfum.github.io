import { useEffect, useState } from "react";
import { CheckCheck, Inbox, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { fetchContactMessages, updateContactMessageStatus } from "@/lib/supabase";
import type { ContactMessageRecord } from "@/types";

export default function AdminMessages() {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);

  const reload = () =>
    fetchContactMessages().then(setMessages).catch((error: Error) => toast.error(error.message));

  useEffect(() => {
    void reload();
  }, []);

  async function markRead(id: string) {
    await updateContactMessageStatus(id, "read");
    toast.success("Message marqué comme lu");
    void reload();
  }

  return (
    <div className="p-8">
      <div className="mb-10 flex items-end justify-between">
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Contact</p>
          <h1 className="text-4xl font-semibold tracking-tight">Boîte de réception</h1>
        </div>
        <div className="hidden rounded-[22px] border border-border bg-card px-5 py-3 text-sm text-muted-foreground shadow-sm md:flex md:items-center md:gap-2">
          <Inbox size={16} className="text-accent" />
          {messages.filter((message) => message.status === "new").length} nouveau(x)
        </div>
      </div>

      <div className="grid gap-4">
        {messages.map((message) => (
          <article
            key={message.id}
            className="rounded-[28px] border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-lg"
          >
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-3">
                  <h2 className="text-xl font-semibold tracking-tight">{message.name}</h2>
                  <span className={`rounded-full px-3 py-1 text-[9px] uppercase tracking-[0.2em] ${message.status === "new" ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground"}`}>
                    {message.status === "new" ? "Nouveau" : "Lu"}
                  </span>
                </div>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone size={14} />
                  {message.phone}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                {new Date(message.createdAt).toLocaleString("fr-DZ")}
              </p>
            </div>
            <div className="rounded-[22px] bg-secondary/70 p-5">
              <p className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                <MessageCircle size={14} />
                Message
              </p>
              <p className="text-sm leading-7">{message.message}</p>
            </div>
            {message.status === "new" && (
              <button
                onClick={() => void markRead(message.id)}
                className="mt-5 inline-flex items-center gap-2 rounded-[18px] bg-black px-5 py-3 text-xs uppercase tracking-[0.2em] text-white"
              >
                <CheckCheck size={14} />
                Marquer comme lu
              </button>
            )}
          </article>
        ))}
        {messages.length === 0 && (
          <div className="rounded-[28px] border border-border bg-card px-6 py-16 text-center text-sm text-muted-foreground shadow-sm">
            Aucun message pour le moment.
          </div>
        )}
      </div>
    </div>
  );
}
