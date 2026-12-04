import { createId } from "@/features/studio/lib/ids";
import type { ChecklistNode } from "@/features/studio/lib/types";

/** Section → task → subtask. */
export const MAX_DEPTH = 3;

export const newNode = (title = ""): ChecklistNode => ({
  id: createId("chk"),
  title,
  required: true,
  done: false,
  children: [],
});

/**
 * PRD rule 5: attaching an SOP copies it. Fresh ids and unchecked boxes mean the
 * video's checklist shares nothing with the library template.
 */
export const copyChecklist = (nodes: ChecklistNode[]): ChecklistNode[] =>
  nodes.map((n) => ({ ...n, id: createId("chk"), done: false, children: copyChecklist(n.children) }));

export const updateNode = (
  nodes: ChecklistNode[],
  id: string,
  patch: (node: ChecklistNode) => ChecklistNode,
): ChecklistNode[] =>
  nodes.map((n) => (n.id === id ? patch(n) : { ...n, children: updateNode(n.children, id, patch) }));

export const removeNode = (nodes: ChecklistNode[], id: string): ChecklistNode[] =>
  nodes.filter((n) => n.id !== id).map((n) => ({ ...n, children: removeNode(n.children, id) }));

export function moveNode(nodes: ChecklistNode[], id: string, offset: -1 | 1): ChecklistNode[] {
  const from = nodes.findIndex((n) => n.id === id);
  if (from === -1) return nodes.map((n) => ({ ...n, children: moveNode(n.children, id, offset) }));
  const to = from + offset;
  if (to < 0 || to >= nodes.length) return nodes;
  const next = [...nodes];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

/** Set a leaf, or every leaf under a parent. */
export const setDone = (node: ChecklistNode, done: boolean): ChecklistNode => ({
  ...node,
  done,
  children: node.children.map((c) => setDone(c, done)),
});

export const isNodeDone = (node: ChecklistNode): boolean =>
  node.children.length ? node.children.every(isNodeDone) : node.done;

export const isNodePartial = (node: ChecklistNode): boolean =>
  !isNodeDone(node) && node.children.some((c) => isNodeDone(c) || isNodePartial(c));

/** Drop blank rows before saving. */
export const pruneEmpty = (nodes: ChecklistNode[]): ChecklistNode[] =>
  nodes
    .map((n) => ({ ...n, title: n.title.trim(), children: pruneEmpty(n.children) }))
    .filter((n) => n.title || n.children.length)
    .map((n) => ({ ...n, title: n.title || "Untitled section" }));
