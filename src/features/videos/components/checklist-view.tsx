"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { isNodeDone, isNodePartial } from "@/features/sops/lib/checklist";
import { Pill } from "@/features/studio/components/ui-bits";
import type { ChecklistNode } from "@/features/studio/lib/types";
import { cn } from "@/lib/utils";
import { checklistProgress } from "../lib/selectors";

function Nodes({
  nodes,
  disabled,
  onToggle,
}: {
  nodes: ChecklistNode[];
  disabled: boolean;
  onToggle: (id: string, done: boolean) => void;
}) {
  return (
    <ul className="space-y-2">
      {nodes.map((node) => {
        const done = isNodeDone(node);
        return (
          <li className="space-y-2" key={node.id}>
            <Label className="items-start font-normal">
              <Checkbox
                checked={done}
                disabled={disabled}
                indeterminate={isNodePartial(node)}
                onCheckedChange={(checked) => onToggle(node.id, checked)}
              />
              <span className={cn(node.children.length && "font-medium", done && "text-muted-foreground line-through")}>{node.title}</span>
              {!node.required && <Pill>Optional</Pill>}
            </Label>
            {node.children.length > 0 && (
              <div className="ms-2 border-s ps-4">
                <Nodes disabled={disabled} nodes={node.children} onToggle={onToggle} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function ChecklistView({
  nodes,
  disabled = false,
  onToggle,
}: {
  nodes: ChecklistNode[];
  disabled?: boolean;
  onToggle: (id: string, done: boolean) => void;
}) {
  const progress = checklistProgress(nodes);
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <p className="text-muted-foreground text-xs tabular-nums">
          {progress.done} of {progress.total} done
          {progress.requiredLeft > 0 && ` · ${progress.requiredLeft} required left`}
        </p>
        <Progress aria-label="Checklist progress" value={progress.percent} />
      </div>
      <Nodes disabled={disabled} nodes={nodes} onToggle={onToggle} />
    </div>
  );
}
