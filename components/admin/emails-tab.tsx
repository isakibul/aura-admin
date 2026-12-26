"use client";

import { FormEvent, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { MailIcon, SearchIcon, SendIcon, TrashIcon } from "@/components/icons";
import { Badge, EmptyState, btnPrimaryCls, inputCls } from "@/components/ui";
import type { EmailRecord } from "@/lib/types";

type EmailsTabProps = {
  emails: EmailRecord[];
  onSendEmail: (payload: {
    recipient: string;
    subject: string;
    body: string;
  }) => Promise<boolean>;
  onDeleteEmail: (id: string) => Promise<boolean>;
};

export function EmailsTab({
  emails,
  onSendEmail,
  onDeleteEmail,
}: EmailsTabProps) {
  const [recipient, setRecipient] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState("");
  const [deletingEmail, setDeletingEmail] = useState<EmailRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return emails;
    return emails.filter(
      (e) =>
        e.recipient.toLowerCase().includes(q) ||
        e.subject.toLowerCase().includes(q) ||
        (e.source || "").toLowerCase().includes(q),
    );
  }, [emails, search]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const ok = await onSendEmail({ recipient, subject, body });
      if (ok) {
        setRecipient("");
        setSubject("");
        setBody("");
      }
    } finally {
      setSending(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEmail) return;
    setDeleting(true);
    try {
      const ok = await onDeleteEmail(deletingEmail.id);
      if (ok) setDeletingEmail(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="lg:col-span-4 rounded-xl border border-border bg-surface p-5 shadow-2xs self-start">
        <h2 className="text-sm font-semibold text-text mb-4">Compose Email</h2>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Recipient
            </label>
            <input
              type="email"
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="customer@example.com"
              className={inputCls}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Subject
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Order update"
              className={inputCls}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-muted">
              Message
            </label>
            <textarea
              required
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message..."
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            disabled={sending}
            className={`${btnPrimaryCls} w-full`}
          >
            <SendIcon className="h-4 w-4" />
            {sending ? "Sending..." : "Send email"}
          </button>
        </form>
      </section>

      <section className="lg:col-span-8 space-y-4">
        <div className="relative max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2 h-4 w-4 text-text-subtle" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter sent emails..."
            className={`${inputCls} pl-7`}
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<MailIcon className="h-5 w-5" />}
            title="No emails logged"
            description="Outgoing verification, checkout, and admin emails appear here."
          />
        ) : (
          <div className="rounded-xl border border-border bg-surface shadow-2xs divide-y divide-border overflow-hidden">
            {filtered.map((email) => (
              <div key={email.id} className="p-4 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-medium text-sm text-text">
                    {email.subject}
                  </div>
                  <div className="flex items-center gap-2">
                    {email.source && <Badge>{email.source}</Badge>}
                    <span className="text-xs text-text-subtle">
                      {email.sentAt || email.createdAt
                        ? new Date(
                            email.sentAt || email.createdAt || "",
                          ).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete email ${email.subject}`}
                      onClick={() => setDeletingEmail(email)}
                      className="rounded-lg p-1 text-text-subtle hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="font-mono text-xs text-text-muted">
                  To: {email.recipient}
                </div>
                <p className="text-xs text-text-subtle whitespace-pre-line line-clamp-3">
                  {email.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>

    <ConfirmDialog
      open={Boolean(deletingEmail)}
      title="Delete Email"
      description={
        deletingEmail
          ? `Are you sure you want to permanently delete the logged email "${deletingEmail.subject}" sent to ${deletingEmail.recipient}?`
          : ""
      }
      confirmLabel="Delete Email"
      loading={deleting}
      onConfirm={() => void handleConfirmDelete()}
      onCancel={() => setDeletingEmail(null)}
    />
    </>
  );
}
