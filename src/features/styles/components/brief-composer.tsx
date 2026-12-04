"use client";

import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Composer, ComposerInput, ComposerItem, ComposerList, ComposerPopup, ComposerStatus } from "@/components/ui/composer";
import { Pill, SimpleSelect } from "@/features/studio/components/ui-bits";
import { useStudio } from "@/features/studio/lib/store";
import type { ComposerValue } from "@/lib/composer-document";
import type { StyleAttachment } from "../lib/copy";
import { approvedReferences, FORMAT_LABEL } from "../lib/selectors";

/** Styles tagged inside the description. Deleting the tag detaches it again. */
export function attachmentsFromBrief(value: ComposerValue): StyleAttachment[] {
  return value.flatMap((part): StyleAttachment[] => {
    if (part.type === "text") return [];
    const [type, styleId, referenceId] = part.id.split(":");
    if (type === "style") return [{ styleId, referenceIds: null }];
    return type === "ref" ? [{ styleId, referenceIds: [referenceId] }] : [];
  });
}

/** The video description. Type "@" to pull in a whole style or a single reference. */
export function BriefComposer({ value, onChange }: { value: ComposerValue; onChange: (value: ComposerValue) => void }) {
  const { styles } = useStudio();
  const items = [
    ...styles.map((s) => ({ id: `style:${s.id}`, label: s.name, description: `${FORMAT_LABEL[s.format]} style` })),
    ...styles.flatMap((s) => approvedReferences(s).map((r) => ({ id: `ref:${s.id}:${r.id}`, label: r.title, description: `Reference · ${s.name}` }))),
  ];

  return (
    // Rendered as a div: it sits inside the video form.
    <Composer
      className="w-full"
      onValueChange={(next) => onChange(next)}
      render={<div />}
      submitOnEnter="never"
      triggers={[{ character: "@", items }]}
      value={value}
    >
      <ComposerInput aria-label="Description" placeholder="What should this video do? Type @ to reference a style." />
      <ComposerPopup side="bottom">
        <ComposerStatus className="empty:hidden" />
        <ComposerList>
          {(item) => (
            <ComposerItem key={item.id} value={item}>
              <span className="truncate">{item.label}</span>
              <span className="ms-auto shrink-0 text-muted-foreground text-xs">{item.description}</span>
            </ComposerItem>
          )}
        </ComposerList>
      </ComposerPopup>
    </Composer>
  );
}

export function AttachedStyles({
  attachments,
  picked,
  onPickedChange,
}: {
  /** Everything that will be copied into the video. */
  attachments: StyleAttachment[];
  /** Ids added with the picker rather than typed in the description. */
  picked: string[];
  onPickedChange: (ids: string[]) => void;
}) {
  const { styles } = useStudio();
  const available = styles.filter((s) => !picked.includes(s.id));

  return (
    <div className="w-full space-y-2">
      {available.length > 0 && (
        <SimpleSelect
          label="Add a style"
          onChange={(id) => onPickedChange([...picked, id])}
          options={available.map((s) => ({ value: s.id, label: s.name }))}
          placeholder="Add a whole style"
          value={null}
        />
      )}
      {attachments.length > 0 && (
        <ul aria-label="Attached styles" className="space-y-1.5">
          {attachments.map((a) => {
            const style = styles.find((s) => s.id === a.styleId);
            if (!style) return null;
            return (
              <li className="flex items-center gap-2 text-sm" key={a.styleId}>
                <span className="min-w-0 truncate font-medium">{style.name}</span>
                <Pill tone="info">{a.referenceIds ? `${a.referenceIds.length} chosen` : "Whole style"}</Pill>
                {picked.includes(a.styleId) ? (
                  <Button aria-label={`Remove ${style.name}`} className="ms-auto" onClick={() => onPickedChange(picked.filter((id) => id !== a.styleId))} size="icon-xs" variant="ghost">
                    <XIcon />
                  </Button>
                ) : (
                  <span className="ms-auto text-muted-foreground text-xs">from description</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
