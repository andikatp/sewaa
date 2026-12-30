import { Card, CardContent } from "@/components/ui/card";

type Tone = "default" | "primary" | "amber";

type Props = Readonly<{
  label: string;
  value: string | number;
  hint?: string;
  tone?: Tone;
}>;

const TONE: Record<Tone, string> = {
  default: "",
  primary: "bg-primary/5",
  amber: "bg-secondary/10",
};

export default function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: Props) {
  return (
    <Card className={`gap-0 py-3 ${TONE[tone]}`}>
      <CardContent className="px-3">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-extrabold tabular-nums">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
}
