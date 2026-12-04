"use client";

import { useState } from "react";
import { ExternalLinkIcon, PlusIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isHttpUrl } from "../lib/format";

export function LinkList({ links }: { links: string[] }) {
  if (!links.length) return <p className="text-muted-foreground text-sm">No reference links.</p>;
  return (
    <ul className="space-y-1.5">
      {links.map((link) => (
        <li key={link}>
          {/* Only http(s) becomes clickable; anything else renders as text. */}
          {isHttpUrl(link) ? (
            <a className="inline-flex max-w-full items-center gap-1.5 text-sm underline-offset-4 hover:underline" href={link} rel="noopener noreferrer" target="_blank">
              <ExternalLinkIcon aria-hidden className="size-3.5 shrink-0" />
              <span className="truncate">{link}</span>
            </a>
          ) : (
            <span className="text-sm">{link}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function LinkListInput({ value, onChange }: { value: string[]; onChange: (links: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const add = () => {
    const link = draft.trim();
    if (!link) return;
    if (!isHttpUrl(link)) return setError("Enter a full link starting with https://");
    if (!value.includes(link)) onChange([...value, link]);
    setDraft("");
    setError("");
  };

  return (
    <div className="w-full space-y-2">
      <div className="flex gap-2">
        <Input
          aria-invalid={error ? true : undefined}
          aria-label="Reference link"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            add();
          }}
          placeholder="https://…"
          type="url"
          value={draft}
        />
        <Button onClick={add} variant="outline">
          <PlusIcon aria-hidden /> Add
        </Button>
      </div>
      {error && <p className="text-destructive-foreground text-xs" role="alert">{error}</p>}
      {value.map((link) => (
        <div className="flex items-center gap-2 text-sm" key={link}>
          <span className="min-w-0 flex-1 truncate text-muted-foreground">{link}</span>
          <Button aria-label={`Remove ${link}`} onClick={() => onChange(value.filter((l) => l !== link))} size="icon-xs" variant="ghost">
            <XIcon />
          </Button>
        </div>
      ))}
    </div>
  );
}
