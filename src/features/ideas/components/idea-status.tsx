import { Pill, type Tone } from "@/features/studio/components/ui-bits";
import type { IdeaStatus } from "@/features/studio/lib/types";

export const IDEA_LABEL: Record<IdeaStatus, string> = {
  backlog: "Backlog",
  discussing: "Discussing",
  approved: "Approved",
  rejected: "Rejected",
  converted: "Converted to video",
};

const TONE: Record<IdeaStatus, Tone> = {
  backlog: "neutral",
  discussing: "info",
  approved: "success",
  rejected: "danger",
  converted: "warning",
};

export const IdeaStatusPill = ({ status }: { status: IdeaStatus }) => <Pill tone={TONE[status]}>{IDEA_LABEL[status]}</Pill>;
