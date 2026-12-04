"use client";

import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Frame, FramePanel } from "@/components/ui/frame";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { can } from "@/features/auth/lib/permissions";
import { TagFilter } from "@/features/studio/components/tag-input";
import { EmptyState, PageHeader, Pill, SimpleSelect } from "@/features/studio/components/ui-bits";
import { useCurrentUser, useStudio } from "@/features/studio/lib/store";
import { STYLE_FORMATS, type Style, type StyleFormat } from "@/features/studio/lib/types";
import { approvedReferences, FORMAT_LABEL, suggestedReferences } from "../lib/selectors";
import { ReferenceCard, ReferenceGrid, ReferenceMedia } from "./reference-board";

function StyleCard({ style, manages }: { style: Style; manages: boolean }) {
  const references = approvedReferences(style);
  const waiting = suggestedReferences(style).length;
  return (
    <li>
      <Link className="block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring" href={`/styles/${style.id}`}>
        <Frame className="h-full">
          <FramePanel className="h-full space-y-3 overflow-hidden p-0">
            <div aria-hidden className="grid h-36 grid-cols-3 gap-px overflow-hidden bg-muted">
              {references.slice(0, 3).map((r) => (
                <ReferenceMedia className="h-36 [&>img]:h-full" key={r.id} reference={r} />
              ))}
            </div>
            <div className="space-y-2 px-4 pb-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold">{style.name}</h2>
                <Pill tone="info">{FORMAT_LABEL[style.format]}</Pill>
              </div>
              <p className="text-muted-foreground text-sm">{style.summary}</p>
              <p className="flex flex-wrap items-center gap-1">
                {style.tags.map((t) => (
                  <Pill key={t}>{t}</Pill>
                ))}
              </p>
              <p className="flex flex-wrap items-center gap-2 text-muted-foreground text-xs">
                {references.length} {references.length === 1 ? "reference" : "references"}
                {manages && waiting > 0 && <Pill tone="warning">{waiting} to approve</Pill>}
              </p>
            </div>
          </FramePanel>
        </Frame>
      </Link>
    </li>
  );
}

export function StyleLibrary() {
  const user = useCurrentUser();
  const { styles } = useStudio();
  const manages = can(user, "styles:manage");
  const [format, setFormat] = useState<StyleFormat | "all">("all");
  const [query, setQuery] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const inFormat = styles.filter((s) => format === "all" || s.format === format);
  const needle = query.trim().toLowerCase();
  const matches = (haystack: string[], own: string[]) =>
    (!needle || haystack.join(" ").toLowerCase().includes(needle)) && tags.every((t) => own.includes(t));

  const shownStyles = inFormat.filter((s) =>
    matches([s.name, s.summary, ...s.tags], [...s.tags, ...approvedReferences(s).flatMap((r) => r.tags)]),
  );
  const shownReferences = inFormat.flatMap((style) =>
    approvedReferences(style)
      .filter((r) => matches([r.title, r.caption, style.name, ...r.tags], [...r.tags, ...style.tags]))
      .map((reference) => ({ style, reference })),
  );
  const usedTags = [...new Set(inFormat.flatMap((s) => [...s.tags, ...approvedReferences(s).flatMap((r) => r.tags)]))].sort();

  const newButton = manages && (
    <Button render={<Link href="/styles/new" />}>
      <PlusIcon aria-hidden /> New style
    </Button>
  );

  return (
    <>
      <PageHeader description="What each look is, why it works, and examples worth copying." title="Style library">
        {newButton}
      </PageHeader>
      <div className="flex flex-wrap gap-2">
        <Input aria-label="Search styles" className="max-w-xs" onChange={(e) => setQuery(e.target.value)} placeholder="Search styles and references" type="search" value={query} />
        <SimpleSelect
          className="w-44"
          label="Format"
          onChange={setFormat}
          options={[{ value: "all" as const, label: "All formats" }, ...STYLE_FORMATS.map((f) => ({ value: f, label: FORMAT_LABEL[f] }))]}
          value={format}
        />
      </div>
      <TagFilter onChange={setTags} tags={usedTags} value={tags} />
      <Tabs defaultValue="styles">
        <TabsList>
          <TabsTab value="styles">Styles ({shownStyles.length})</TabsTab>
          <TabsTab value="board">Reference board ({shownReferences.length})</TabsTab>
        </TabsList>
        <TabsPanel className="pt-3" value="styles">
          {shownStyles.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shownStyles.map((s) => (
                <StyleCard key={s.id} manages={manages} style={s} />
              ))}
            </ul>
          ) : (
            <EmptyState description="Try another format or clear the filters." title="No styles match">
              {newButton}
            </EmptyState>
          )}
        </TabsPanel>
        <TabsPanel className="pt-3" value="board">
          {shownReferences.length ? (
            <ReferenceGrid>
              {shownReferences.map(({ style, reference }) => (
                <ReferenceCard
                  context={
                    <Link className="block text-xs underline underline-offset-4" href={`/styles/${style.id}`}>
                      {style.name}
                    </Link>
                  }
                  key={reference.id}
                  reference={reference}
                />
              ))}
            </ReferenceGrid>
          ) : (
            <EmptyState description="Add references from a style page." title="No references match" />
          )}
        </TabsPanel>
      </Tabs>
    </>
  );
}
