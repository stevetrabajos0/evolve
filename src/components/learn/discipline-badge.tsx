import { Badge } from "@/components/ui/badge";

const CATEGORY_STYLES: Record<string, string> = {
  ciencias:
    "bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 border-blue-500/20",
  filosofia:
    "bg-violet-500/10 text-violet-600 hover:bg-violet-500/20 border-violet-500/20",
  artes:
    "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border-amber-500/20",
  psicologia:
    "bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20",
  historia:
    "bg-orange-500/10 text-orange-600 hover:bg-orange-500/20 border-orange-500/20",
  matematicas:
    "bg-cyan-500/10 text-cyan-600 hover:bg-cyan-500/20 border-cyan-500/20",
  biologia:
    "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20",
  economia:
    "bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-yellow-500/20",
  default:
    "bg-slate-500/10 text-slate-600 hover:bg-slate-500/20 border-slate-500/20",
};

function getDisciplineCategory(discipline: string): string {
  const d = discipline.toLowerCase();
  if (/físic|cuántic|termodinám|astrono|ciencia/.test(d)) return "ciencias";
  if (/filosof|estoic|existencial|étic|lógic/.test(d)) return "filosofia";
  if (/arte|músic|cine|literatur|diseñ|arquitectur|pintur|lingüístic/.test(d))
    return "artes";
  if (/psicolog|cognitiv|neurocienc|conduct/.test(d)) return "psicologia";
  if (/histori|antropolog|antigua/.test(d)) return "historia";
  if (/matemátic|geometr|álgebr|estadístic/.test(d)) return "matematicas";
  if (/biolog|ecolog|evoluci|genétic/.test(d)) return "biologia";
  if (/econom|finanz/.test(d)) return "economia";
  if (/marcial/.test(d)) return "filosofia";
  return "default";
}

interface DisciplineBadgeProps {
  discipline: string;
}

export function DisciplineBadge({ discipline }: DisciplineBadgeProps) {
  const category = getDisciplineCategory(discipline);
  return (
    <Badge variant="default" className={CATEGORY_STYLES[category]}>
      {discipline}
    </Badge>
  );
}
