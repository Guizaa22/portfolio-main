"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, EyeOff, Loader2, LogOut, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Testimonial } from "@/lib/feedback";

const STORAGE_KEY = "feedback-admin-key";

function readKey() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function saveKey(value: string) {
  try {
    if (value) sessionStorage.setItem(STORAGE_KEY, value);
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* private mode: the key just won't survive a reload */
  }
}

export default function FeedbackAdminPage() {
  const [key, setKey] = useState("");
  const [items, setItems] = useState<Testimonial[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async (adminKey: string) => {
    setBusy("load");
    setError(null);
    try {
      const res = await fetch("/api/feedback/admin", { headers: { "x-admin-key": adminKey }, cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      setItems(data.items as Testimonial[]);
      setKey(adminKey);
      saveKey(adminKey);
    } catch (err) {
      setItems(null);
      setError(err instanceof Error ? err.message : "Could not load reviews.");
      if (err instanceof Error && err.message === "Wrong admin key.") saveKey("");
    } finally {
      setBusy(null);
    }
  }, []);

  useEffect(() => {
    const saved = readKey();
    if (saved) void load(saved);
  }, [load]);

  const act = async (id: string, action: "approve" | "hide" | "delete") => {
    if (action === "delete" && !window.confirm("Delete this review permanently? This cannot be undone.")) return;
    setBusy(id);
    setError(null);
    try {
      const res = await fetch("/api/feedback/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": key },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      await load(key);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusy(null);
    }
  };

  const logout = () => {
    saveKey("");
    setKey("");
    setItems(null);
  };

  if (items === null) {
    return (
      <div className="mx-auto w-full max-w-md px-5 pb-24 pt-32">
        <h1 className="font-display text-3xl font-bold">Review moderation</h1>
        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const value = String(new FormData(e.currentTarget).get("key") ?? "");
            void load(value);
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="admin-key">Admin key</Label>
            <Input id="admin-key" name="key" type="password" required autoComplete="current-password" />
          </div>
          <Button type="submit" disabled={busy === "load"}>
            {busy === "load" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Open
          </Button>
          {error && <p className="text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}
        </form>
      </div>
    );
  }

  const pending = items.filter((t) => t.status === "pending");
  const approved = items.filter((t) => t.status === "approved");

  const renderItem = (t: Testimonial) => (
    <li key={t.id} className="rounded-lg border border-border bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-display text-lg font-bold">
          {t.name}
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            {[t.role, t.company].filter(Boolean).join(" · ")}
          </span>
        </p>
        <time className="text-xs text-muted-foreground" dateTime={t.createdAt}>
          {new Date(t.createdAt).toLocaleString()}
        </time>
      </div>
      <p className="mt-1 text-sm text-primary">{t.relation}</p>
      <p className="mt-3 whitespace-pre-line font-serif text-lg leading-relaxed">{t.quote}</p>
      <p className="mt-3 space-x-4 text-xs text-muted-foreground">
        {t.email && <span>Email: {t.email}</span>}
        {t.linkedin && (
          <a href={t.linkedin} target="_blank" rel="noopener noreferrer nofollow" className="underline hover:text-primary">
            LinkedIn
          </a>
        )}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {t.status === "pending" ? (
          <Button size="sm" onClick={() => act(t.id, "approve")} disabled={busy !== null}>
            <Check className="mr-1.5 h-4 w-4" /> Approve
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={() => act(t.id, "hide")} disabled={busy !== null}>
            <EyeOff className="mr-1.5 h-4 w-4" /> Unpublish
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={() => act(t.id, "delete")} disabled={busy !== null}>
          <Trash2 className="mr-1.5 h-4 w-4" /> Delete
        </Button>
        {busy === t.id && <Loader2 className="h-4 w-4 animate-spin self-center text-muted-foreground" />}
      </div>
    </li>
  );

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pb-24 pt-32">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Review moderation</h1>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => load(key)} disabled={busy !== null}>
            <RefreshCw className="mr-1.5 h-4 w-4" /> Refresh
          </Button>
          <Button size="sm" variant="outline" onClick={logout}>
            <LogOut className="mr-1.5 h-4 w-4" /> Lock
          </Button>
        </div>
      </div>
      {error && <p className="mt-4 text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}

      <h2 className="mt-10 font-display text-xl font-bold">Waiting for approval ({pending.length})</h2>
      {pending.length ? <ul className="mt-4 space-y-4">{pending.map(renderItem)}</ul> : <p className="mt-2 text-muted-foreground">Nothing to review.</p>}

      <h2 className="mt-12 font-display text-xl font-bold">Published ({approved.length})</h2>
      {approved.length ? <ul className="mt-4 space-y-4">{approved.map(renderItem)}</ul> : <p className="mt-2 text-muted-foreground">No published reviews yet.</p>}
    </div>
  );
}
