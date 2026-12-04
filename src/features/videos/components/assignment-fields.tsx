"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/components/ui/number-field";
import { activeEditors } from "@/features/editors/lib/stats";
import { MultiSelect, SimpleSelect } from "@/features/studio/components/ui-bits";
import { useStudio } from "@/features/studio/lib/store";

export interface AssignmentDraft {
  primaryEditorId: string | null;
  additionalEditorIds: string[];
  days: number;
  hours: number;
  minutes: number;
  /** Value of a datetime-local input. */
  deadline: string;
}

export const estimateOf = (d: AssignmentDraft) => d.days * 1440 + d.hours * 60 + d.minutes;

export function toLocalInput(iso: string) {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function assignmentDraft(source?: {
  primaryEditorId: string;
  additionalEditorIds: string[];
  estimateMinutes: number;
  deadline: string;
}): AssignmentDraft {
  const total = source?.estimateMinutes ?? 480;
  return {
    primaryEditorId: source?.primaryEditorId ?? null,
    additionalEditorIds: source?.additionalEditorIds ?? [],
    days: Math.floor(total / 1440),
    hours: Math.floor((total % 1440) / 60),
    minutes: total % 60,
    deadline: source ? toLocalInput(source.deadline) : "",
  };
}

export function validateAssignment(d: AssignmentDraft): string | null {
  if (!d.primaryEditorId) return "Choose a primary editor.";
  if (estimateOf(d) <= 0) return "Add an estimated completion time.";
  if (!d.deadline) return "Set a submission deadline.";
  return null;
}

export function AssignmentFields({ value, onChange }: { value: AssignmentDraft; onChange: (next: AssignmentDraft) => void }) {
  const { users } = useStudio();
  const options = activeEditors(users).map((u) => ({ value: u.id, label: u.name }));
  const set = (patch: Partial<AssignmentDraft>) => onChange({ ...value, ...patch });

  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <Field>
        <FieldLabel>Primary editor</FieldLabel>
        <SimpleSelect
          label="Primary editor"
          onChange={(id) => set({ primaryEditorId: id, additionalEditorIds: value.additionalEditorIds.filter((x) => x !== id) })}
          options={options}
          placeholder="Gets performance credit"
          value={value.primaryEditorId}
        />
      </Field>
      <Field>
        <FieldLabel>Additional editors (optional)</FieldLabel>
        <MultiSelect
          label="Additional editors"
          onChange={(ids) => set({ additionalEditorIds: ids })}
          options={options.filter((o) => o.value !== value.primaryEditorId)}
          placeholder="None"
          value={value.additionalEditorIds}
        />
      </Field>
      <fieldset className="space-y-2">
        <legend className="mb-2 font-medium text-sm">Estimated completion time</legend>
        <div className="grid grid-cols-3 gap-2">
          {([["days", "Days", 365], ["hours", "Hours", 23], ["minutes", "Minutes", 59]] as const).map(([key, label, max]) => (
            <div className="space-y-1" key={key}>
              <NumberField aria-label={label} max={max} min={0} onValueChange={(n) => set({ [key]: n ?? 0 })} value={value[key]}>
                <NumberFieldGroup>
                  <NumberFieldDecrement />
                  <NumberFieldInput aria-label={label} />
                  <NumberFieldIncrement />
                </NumberFieldGroup>
              </NumberField>
              <p className="text-muted-foreground text-xs">{label}</p>
            </div>
          ))}
        </div>
      </fieldset>
      <Field>
        <FieldLabel>Submission deadline</FieldLabel>
        <Input onChange={(e) => set({ deadline: e.target.value })} type="datetime-local" value={value.deadline} />
      </Field>
    </div>
  );
}
