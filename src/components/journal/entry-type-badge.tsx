import { Badge } from "@/components/ui/badge";
import type { JournalEntry } from "@/types";

const typeConfig: Record<
  NonNullable<JournalEntry["type"]>,
  { label: string; className: string }
> = {
  reflection: {
    label: "Reflexión",
    className:
      "bg-violet-500/10 text-violet-600 hover:bg-violet-500/20 border-violet-500/20",
  },
  idea: {
    label: "Idea",
    className:
      "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border-amber-500/20",
  },
  vent: {
    label: "Desahogo",
    className:
      "bg-red-500/10 text-red-600 hover:bg-red-500/20 border-red-500/20",
  },
  essay: {
    label: "Ensayo",
    className:
      "bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 border-blue-500/20",
  },
  question: {
    label: "Pregunta",
    className:
      "bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20",
  },
};

interface EntryTypeBadgeProps {
  type: JournalEntry["type"];
}

export function EntryTypeBadge({ type }: EntryTypeBadgeProps) {
  if (!type) return null;
  const config = typeConfig[type];
  return (
    <Badge variant="default" className={config.className}>
      {config.label}
    </Badge>
  );
}
