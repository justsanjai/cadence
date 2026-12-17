import React, { useState } from "react";
import { Archive, Bell, CheckCheck, Mail, Plus, Star } from "lucide-react";
import { AppNotification, MailItem, useCadenceStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Field,
  IconButton,
  Input,
  Select,
  Textarea,
  useToast,
} from "@/components/ui/primitives";

export function InboxPage() {
  const { state, update } = useCadenceStore();
  const toast = useToast();

  const [view, setView] = useState<"mails" | "notifications">("mails");
  const [mailFilter, setMailFilter] = useState<"all" | "important" | "newsletter" | "updates" | "starred">("all");

  // Add mail / alert dialogs
  const [openAddMail, setOpenAddMail] = useState(false);
  const [sender, setSender] = useState("");
  const [subject, setSubject] = useState("");
  const [preview, setPreview] = useState("");
  const [category, setCategory] = useState<MailItem["category"]>("important");

  const [openAddNotif, setOpenAddNotif] = useState(false);
  const [nTitle, setNTitle] = useState("");
  const [nDetail, setNDetail] = useState("");
  const [nSource, setNSource] = useState<AppNotification["source"]>("routine");

  const visibleMails = state.mails.filter((m) => {
    if (m.archived) return false;
    if (mailFilter === "starred") return m.starred;
    if (mailFilter === "all") return true;
    return m.category === mailFilter;
  });

  const toggleMailRead = (id: string) => {
    update((prev) => ({
      ...prev,
      mails: prev.mails.map((m) => (m.id === id ? { ...m, unread: !m.unread } : m)),
    }));
  };

  const toggleStar = (id: string) => {
    update((prev) => ({
      ...prev,
      mails: prev.mails.map((m) => (m.id === id ? { ...m, starred: !m.starred } : m)),
    }));
  };

  const archiveMail = (id: string) => {
    update((prev) => ({
      ...prev,
      mails: prev.mails.map((m) => (m.id === id ? { ...m, archived: true, unread: false } : m)),
    }));
    toast("Mail archived");
  };

  const markAllNotifsRead = () => {
    update((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    toast("All notifications marked as read");
  };

  const toggleNotifRead = (id: string) => {
    update((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: !n.read } : n)),
    }));
  };

  const handleAddMail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sender.trim() || !subject.trim()) return;
    update((prev) => ({
      ...prev,
      mails: [
        {
          id: `mail_${Date.now()}`,
          sender: sender.trim(),
          subject: subject.trim(),
          preview: preview.trim() || "Added manually to your focused inbox.",
          category,
          time: "Just now",
          unread: true,
          starred: false,
          archived: false,
        },
        ...prev.mails,
      ],
    }));
    setSender("");
    setSubject("");
    setPreview("");
    setOpenAddMail(false);
    toast("Mail added to inbox");
  };

  const handleAddNotif = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nTitle.trim()) return;
    update((prev) => ({
      ...prev,
      notifications: [
        {
          id: `n_${Date.now()}`,
          title: nTitle.trim(),
          detail: nDetail.trim() || "Personal reminder",
          source: nSource,
          time: "Just now",
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    setNTitle("");
    setNDetail("");
    setOpenAddNotif(false);
    toast("Notification added");
  };

  const unreadMailsCount = state.mails.filter((m) => m.unread && !m.archived).length;
  const unreadNotifsCount = state.notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
            Focused Attention
          </p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.025em]">Mails &amp; Notifications</h1>
          <p className="mt-1 text-sm text-ink-soft dark:text-white/55">
            See only what matters — triage mails and habit alerts in one calm stream.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {view === "mails" ? (
            <Button size="sm" onClick={() => setOpenAddMail(true)}>
              <Plus className="h-4 w-4" /> Add mail
            </Button>
          ) : (
            <>
              <Button size="sm" variant="secondary" onClick={markAllNotifsRead}>
                <CheckCheck className="h-4 w-4" /> Mark all read
              </Button>
              <Button size="sm" onClick={() => setOpenAddNotif(true)}>
                <Plus className="h-4 w-4" /> Add alert
              </Button>
            </>
          )}
        </div>
      </header>

      {/* Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-xl border border-line bg-surface p-1 dark:border-night-line dark:bg-night-raised">
          <button
            onClick={() => setView("mails")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition",
              view === "mails"
                ? "bg-ink text-white dark:bg-white dark:text-night"
                : "text-ink-soft hover:text-ink dark:text-white/60 dark:hover:text-white"
            )}
          >
            <Mail className="h-4 w-4" /> Mails ({unreadMailsCount})
          </button>
          <button
            onClick={() => setView("notifications")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition",
              view === "notifications"
                ? "bg-ink text-white dark:bg-white dark:text-night"
                : "text-ink-soft hover:text-ink dark:text-white/60 dark:hover:text-white"
            )}
          >
            <Bell className="h-4 w-4" /> Notifications ({unreadNotifsCount})
          </button>
        </div>

        {view === "mails" && (
          <div className="flex flex-wrap gap-1.5">
            {(["all", "important", "newsletter", "updates", "starred"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setMailFilter(f)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition",
                  mailFilter === f
                    ? "bg-accent-soft text-accent dark:bg-accent/30 dark:text-sage"
                    : "text-ink-soft hover:bg-black/[0.04] dark:text-white/60 dark:hover:bg-white/[0.06]"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      {view === "mails" ? (
        visibleMails.length === 0 ? (
          <EmptyState
            icon={<Mail className="h-5 w-5" />}
            title="Inbox clear"
            body="No mails match this filter right now."
          />
        ) : (
          <Card className="divide-y divide-line p-0 dark:divide-night-line">
            {visibleMails.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex items-start justify-between gap-4 p-5 transition",
                  m.unread ? "bg-surface dark:bg-night-raised" : "bg-paper/40 opacity-80 dark:bg-night/40"
                )}
              >
                <button onClick={() => toggleMailRead(m.id)} className="min-w-0 flex-1 text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    {m.unread && <span className="h-2 w-2 rounded-full bg-accent dark:bg-sage" />}
                    <span className="text-sm font-semibold">{m.sender}</span>
                    <Badge
                      variant={
                        m.category === "important" ? "amber" : m.category === "newsletter" ? "accent" : "neutral"
                      }
                    >
                      {m.category}
                    </Badge>
                    <span className="tnum text-xs text-ink-faint dark:text-white/40">{m.time}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-ink dark:text-white/90">{m.subject}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-ink-soft dark:text-white/55">{m.preview}</p>
                </button>

                <div className="flex shrink-0 items-center gap-1">
                  <IconButton label="Star mail" onClick={() => toggleStar(m.id)}>
                    <Star
                      className={cn("h-4 w-4", m.starred && "fill-amber-400 text-amber-500")}
                    />
                  </IconButton>
                  <IconButton label="Archive mail" onClick={() => archiveMail(m.id)}>
                    <Archive className="h-4 w-4" />
                  </IconButton>
                </div>
              </div>
            ))}
          </Card>
        )
      ) : state.notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-5 w-5" />}
          title="No notifications"
          body="Everything is quiet."
        />
      ) : (
        <Card className="divide-y divide-line p-0 dark:divide-night-line">
          {state.notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => toggleNotifRead(n.id)}
              className={cn(
                "flex w-full items-start justify-between gap-4 p-5 text-left transition",
                !n.read ? "bg-surface dark:bg-night-raised" : "bg-paper/40 opacity-75 dark:bg-night/40"
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {!n.read && <span className="h-2 w-2 rounded-full bg-accent dark:bg-sage" />}
                  <span className="text-sm font-semibold">{n.title}</span>
                  <Badge variant={n.urgent ? "danger" : "neutral"}>{n.source}</Badge>
                </div>
                <p className="mt-1 text-xs text-ink-soft dark:text-white/60">{n.detail}</p>
              </div>
              <span className="tnum shrink-0 text-xs text-ink-faint dark:text-white/40">{n.time}</span>
            </button>
          ))}
        </Card>
      )}

      {/* Add Mail Dialog */}
      <Dialog open={openAddMail} onClose={() => setOpenAddMail(false)} title="Add mail item" size="sm">
        <form onSubmit={handleAddMail} className="space-y-4">
          <Field label="Sender">
            <Input value={sender} onChange={(e) => setSender(e.target.value)} required placeholder="e.g. GitHub, Vercel, Newsletter" />
          </Field>
          <Field label="Subject">
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} required placeholder="Subject line" />
          </Field>
          <Field label="Category">
            <Select value={category} onChange={(e) => setCategory(e.target.value as MailItem["category"])}>
              <option value="important">Important</option>
              <option value="newsletter">Newsletter</option>
              <option value="updates">Updates</option>
            </Select>
          </Field>
          <Field label="Preview">
            <Textarea rows={2} value={preview} onChange={(e) => setPreview(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpenAddMail(false)}>Cancel</Button>
            <Button type="submit">Add to inbox</Button>
          </div>
        </form>
      </Dialog>

      {/* Add Notification Dialog */}
      <Dialog open={openAddNotif} onClose={() => setOpenAddNotif(false)} title="Add notification" size="sm">
        <form onSubmit={handleAddNotif} className="space-y-4">
          <Field label="Title">
            <Input value={nTitle} onChange={(e) => setNTitle(e.target.value)} required placeholder="e.g. Evening reading reminder" />
          </Field>
          <Field label="Source">
            <Select value={nSource} onChange={(e) => setNSource(e.target.value as AppNotification["source"])}>
              <option value="routine">Routine</option>
              <option value="hobby">Hobby</option>
              <option value="meal">Meal</option>
              <option value="wellness">Wellness</option>
              <option value="mail">Mail</option>
            </Select>
          </Field>
          <Field label="Details">
            <Textarea rows={2} value={nDetail} onChange={(e) => setNDetail(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpenAddNotif(false)}>Cancel</Button>
            <Button type="submit">Add alert</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
