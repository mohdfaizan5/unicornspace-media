"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toastManager } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { KpiName, Section } from "@/features/studio/components/ui-bits";
import { formatScore } from "@/features/studio/lib/format";
import { createId } from "@/features/studio/lib/ids";
import type { ReviewDecision, TimestampComment, Video } from "@/features/studio/lib/types";
import { roundRating } from "@/features/videos/lib/selectors";
import { submitReview } from "../lib/actions";

// Rating scale is 1–10 (PRD section 12, pending confirmation).
const SCALE = Array.from({ length: 10 }, (_, i) => String(i + 1));
const TIMESTAMP = /^(\d{1,2}:)?[0-5]?\d:[0-5]\d$/;

export function ReviewForm({ video }: { video: Video }) {
  const router = useRouter();
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState("");
  const [comments, setComments] = useState<TimestampComment[]>([]);
  const [stamp, setStamp] = useState("");
  const [note, setNote] = useState("");
  const [improve, setImprove] = useState<string[]>([]);
  const [items, setItems] = useState<{ id: string; title: string }[]>([]);
  const [item, setItem] = useState("");
  const [error, setError] = useState("");

  const average = roundRating(Object.values(ratings).map((score) => ({ score })));

  const addComment = () => {
    if (!TIMESTAMP.test(stamp.trim()) || !note.trim()) return setError("Add a timestamp like 00:42 and a comment.");
    setComments([...comments, { id: createId("tc"), timestamp: stamp.trim(), text: note.trim() }]);
    setStamp("");
    setNote("");
    setError("");
  };

  const addItem = () => {
    if (!item.trim()) return;
    setItems([...items, { id: createId("ri"), title: item.trim() }]);
    setItem("");
  };

  const onEnter = (action: () => void) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    action();
  };

  const decide = (decision: ReviewDecision) => {
    // Include a typed-but-not-added revision item so it isn't silently dropped.
    const revisionItems = [...items.map((i) => i.title), item];
    const result = submitReview(video.id, { decision, ratings, feedback, comments, improveKpiIds: improve, revisionItems });
    if (!result.ok) return setError(result.error);
    toastManager.add({ title: decision === "approved" ? "Video approved" : "Revisions requested", type: "success" });
    router.push("/reviews");
  };

  return (
    <div className="space-y-4">
      <Section
        action={<span className="text-sm tabular-nums">This round: ★ {formatScore(average)}</span>}
        description="Rate each KPI from 1 to 10. Tick the ones that need work."
        title="Ratings"
      >
        <ul className="divide-y">
          {video.kpis.map((kpi) => (
            <li className="space-y-2 py-3 first:pt-0 last:pb-0" key={kpi.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-sm"><KpiName important={kpi.important} name={kpi.name} /></span>
                <Label className="font-normal text-muted-foreground text-xs">
                  <Checkbox
                    checked={improve.includes(kpi.id)}
                    onCheckedChange={(on) => setImprove(on ? [...improve, kpi.id] : improve.filter((x) => x !== kpi.id))}
                  />
                  Needs improvement
                </Label>
              </div>
              <ToggleGroup
                aria-label={`${kpi.name} rating`}
                className="flex-wrap"
                onValueChange={(value) => {
                  if (value[0]) setRatings({ ...ratings, [kpi.id]: Number(value[0]) });
                }}
                size="sm"
                value={ratings[kpi.id] ? [String(ratings[kpi.id])] : []}
                variant="default"
              >
                {SCALE.map((n) => (
                  <ToggleGroupItem className="border-input tabular-nums data-pressed:bg-primary data-pressed:text-primary-foreground" key={n} value={n} variant="outline">
                    {n}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Feedback">
        <div className="space-y-4">
          <Field>
            <FieldLabel>General feedback</FieldLabel>
            <Textarea onChange={(e) => setFeedback(e.target.value)} value={feedback} />
          </Field>
          <div className="space-y-2">
            <p className="font-medium text-sm">Timestamped comments</p>
            <div className="flex flex-wrap gap-2">
              <Input aria-label="Timestamp" className="w-24" onChange={(e) => setStamp(e.target.value)} onKeyDown={onEnter(addComment)} placeholder="00:42" value={stamp} />
              <Input aria-label="Comment" className="min-w-40 flex-1" onChange={(e) => setNote(e.target.value)} onKeyDown={onEnter(addComment)} placeholder="Audio is too low" value={note} />
              <Button onClick={addComment} variant="outline"><PlusIcon aria-hidden /> Add</Button>
            </div>
            {comments.map((c) => (
              <div className="flex items-center gap-2 text-sm" key={c.id}>
                <span className="font-mono text-muted-foreground tabular-nums">{c.timestamp}</span>
                <span className="flex-1">{c.text}</span>
                <Button aria-label={`Remove comment at ${c.timestamp}`} onClick={() => setComments(comments.filter((x) => x.id !== c.id))} size="icon-xs" variant="ghost"><XIcon /></Button>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section description="Required when requesting revisions." title="Revision checklist">
        <div className="space-y-2">
          {items.map((i) => (
            <div className="flex items-center gap-2 text-sm" key={i.id}>
              <span className="flex-1">{i.title}</span>
              <Button aria-label={`Remove ${i.title}`} onClick={() => setItems(items.filter((x) => x.id !== i.id))} size="icon-xs" variant="ghost"><XIcon /></Button>
            </div>
          ))}
          <div className="flex gap-2">
            <Input aria-label="Revision item" onChange={(e) => setItem(e.target.value)} onKeyDown={onEnter(addItem)} placeholder="e.g. Tighten the intro" value={item} />
            <Button onClick={addItem} variant="outline"><PlusIcon aria-hidden /> Add</Button>
          </div>
        </div>
      </Section>

      {error && <p className="text-destructive-foreground text-sm" role="alert">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button onClick={() => decide("revisions")} variant="outline">Request revisions</Button>
        <Button onClick={() => decide("approved")}>Approve video</Button>
      </div>
    </div>
  );
}
