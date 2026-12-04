"use client";

import { ArrowDownIcon, ArrowUpIcon, ListPlusIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ChecklistNode } from "@/features/studio/lib/types";
import { MAX_DEPTH, moveNode, newNode, removeNode, updateNode } from "../lib/checklist";

const LEVEL = ["Section", "Task", "Subtask"];

/** Controlled nested checklist editor, shared by the SOP library and per-video checklists. */
export function ChecklistEditor({ value, onChange }: { value: ChecklistNode[]; onChange: (next: ChecklistNode[]) => void }) {
  const rows = (nodes: ChecklistNode[], depth: number) =>
    nodes.map((node, index) => {
      const level = LEVEL[depth - 1];
      const name = node.title || `${level.toLowerCase()} ${index + 1}`;
      return (
        <li className="space-y-2" key={node.id}>
          <div className="flex flex-wrap items-center gap-1.5">
            <Input
              aria-label={`${level} ${index + 1} title`}
              className="min-w-40 flex-1"
              onChange={(e) => onChange(updateNode(value, node.id, (n) => ({ ...n, title: e.target.value })))}
              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
              placeholder={`${level} title`}
              value={node.title}
            />
            <Label className="px-1 font-normal text-muted-foreground text-xs">
              <Checkbox
                checked={node.required}
                onCheckedChange={(checked) => onChange(updateNode(value, node.id, (n) => ({ ...n, required: checked })))}
              />
              Required
            </Label>
            {depth < MAX_DEPTH && (
              <Button
                aria-label={`Add ${LEVEL[depth].toLowerCase()} under ${name}`}
                onClick={() => onChange(updateNode(value, node.id, (n) => ({ ...n, children: [...n.children, newNode()] })))}
                size="icon-sm"
                title={`Add ${LEVEL[depth].toLowerCase()}`}
                variant="ghost"
              >
                <ListPlusIcon />
              </Button>
            )}
            <Button aria-label={`Move ${name} up`} disabled={index === 0} onClick={() => onChange(moveNode(value, node.id, -1))} size="icon-sm" variant="ghost">
              <ArrowUpIcon />
            </Button>
            <Button aria-label={`Move ${name} down`} disabled={index === nodes.length - 1} onClick={() => onChange(moveNode(value, node.id, 1))} size="icon-sm" variant="ghost">
              <ArrowDownIcon />
            </Button>
            <Button aria-label={`Delete ${name}`} onClick={() => onChange(removeNode(value, node.id))} size="icon-sm" variant="ghost">
              <Trash2Icon />
            </Button>
          </div>
          {node.children.length > 0 && <ul className="space-y-2 border-s ps-4">{rows(node.children, depth + 1)}</ul>}
        </li>
      );
    });

  return (
    <div className="w-full space-y-3">
      {value.length > 0 && <ul className="space-y-4">{rows(value, 1)}</ul>}
      <Button onClick={() => onChange([...value, newNode()])} size="sm" variant="outline">
        <PlusIcon aria-hidden /> Add section
      </Button>
    </div>
  );
}
