import { Badge } from "@/components/ui/badge";

const entityConfig: Record<string, { label: string; className: string }> = {
  principle: {
    label: "Principio",
    className:
      "bg-violet-500/10 text-violet-600 hover:bg-violet-500/20 border-violet-500/20",
  },
  goal: {
    label: "Objetivo",
    className:
      "bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 border-blue-500/20",
  },
  declaration: {
    label: "Declaración",
    className:
      "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20",
  },
  entry: {
    label: "Entrada",
    className:
      "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border-amber-500/20",
  },
};

interface EntityTypeBadgeProps {
  type: string;
}

export function EntityTypeBadge({ type }: EntityTypeBadgeProps) {
  const config = entityConfig[type];
  if (!config) return null;
  return (
    <Badge variant="default" className={config.className}>
      {config.label}
    </Badge>
  );
}
