"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxValue,
} from "@/components/ui/combobox";

const CREATE = "create:";
export const normalizeTag = (tag: string) => tag.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 32);

/** Free tags: pick an existing one, or type a new one and create it. */
export function TagInput({
  value,
  onChange,
  suggestions,
  label = "Tags",
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions: string[];
  label?: string;
}) {
  const [query, setQuery] = useState("");
  const draft = normalizeTag(query);
  const known = [...new Set([...suggestions, ...value])];
  const items = draft && !known.includes(draft) ? [...known, `${CREATE}${draft}`] : known;
  const name = (item: string) => (item.startsWith(CREATE) ? item.slice(CREATE.length) : item);

  return (
    <Combobox
      autoHighlight
      inputValue={query}
      itemToStringLabel={name}
      items={items}
      multiple
      onInputValueChange={setQuery}
      onValueChange={(next: string[]) => {
        onChange([...new Set(next.map(name))]);
        setQuery("");
      }}
      value={value}
    >
      <ComboboxChips>
        <ComboboxValue>
          {(selected: string[]) => (
            <>
              {selected.map((tag) => (
                <ComboboxChip aria-label={tag} key={tag}>
                  {tag}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label={label} placeholder={selected.length ? undefined : "Pick or create tags"} />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxPopup>
        <ComboboxEmpty>Type to create a tag.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item.startsWith(CREATE) ? (
                <span className="inline-flex items-center gap-1.5">
                  <PlusIcon aria-hidden className="size-3.5" /> Create “{name(item)}”
                </span>
              ) : (
                item
              )}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxPopup>
    </Combobox>
  );
}

/** Toggleable filter chips used by the library pages. */
export function TagFilter({ tags, value, onChange }: { tags: string[]; value: string[]; onChange: (tags: string[]) => void }) {
  if (!tags.length) return null;
  return (
    <div aria-label="Filter by tag" className="flex flex-wrap gap-1.5" role="group">
      {tags.map((tag) => {
        const active = value.includes(tag);
        return (
          <button
            aria-pressed={active}
            className="rounded-full border px-2.5 py-0.5 text-muted-foreground text-xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-transparent aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            key={tag}
            onClick={() => onChange(active ? value.filter((t) => t !== tag) : [...value, tag])}
            type="button"
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
}
