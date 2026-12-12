"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function FeedbackForm({ invite }: { invite?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setState("sending");
    setError(null);
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, invite }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || "Something went wrong. Please try again.");
      form.reset();
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <div className="rounded-lg border border-primary/50 bg-card p-8" role="status">
        <CheckCircle2 className="h-8 w-8 text-primary" />
        <h3 className="mt-4 font-display text-2xl font-bold">Thank you!</h3>
        <p className="mt-2 font-serif text-lg text-muted-foreground">
          Your review was received. It will appear on the site once I have checked it.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative space-y-5 rounded-lg border border-border bg-card/75 p-6 backdrop-blur-md sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="fb-name">Your name *</Label>
          <Input id="fb-name" name="name" required minLength={2} maxLength={80} autoComplete="name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fb-relation">How we worked together *</Label>
          <Input
            id="fb-relation"
            name="relation"
            required
            minLength={2}
            maxLength={120}
            placeholder="e.g. My supervisor during the 2024 internship"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fb-role">Your role</Label>
          <Input id="fb-role" name="role" maxLength={80} autoComplete="organization-title" placeholder="e.g. Security Lead" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fb-company">Company</Label>
          <Input id="fb-company" name="company" maxLength={80} autoComplete="organization" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="fb-quote">Your review *</Label>
        <Textarea
          id="fb-quote"
          name="quote"
          required
          minLength={30}
          maxLength={800}
          rows={6}
          placeholder="What was it like to work with me? What did I do well?"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="fb-linkedin">LinkedIn profile (shown)</Label>
          <Input id="fb-linkedin" name="linkedin" type="url" maxLength={200} placeholder="https://www.linkedin.com/in/…" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fb-email">Email (private, never shown)</Label>
          <Input id="fb-email" name="email" type="email" maxLength={120} autoComplete="email" />
        </div>
      </div>

      {/* Honeypot for bots: hidden from people and screen readers. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="fb-website">Website</label>
        <input id="fb-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send review"}
        </Button>
        <p className="text-xs text-muted-foreground">Reviews are checked before they are published.</p>
      </div>
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
