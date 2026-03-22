import type { LucideIcon } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  gradient: string;
  delay?: number;
}

export function KpiCard({ title, value, icon: Icon, gradient, delay = 0 }: KpiCardProps) {
  return (
    <div
      className={`glass-card-hover p-5 ${gradient} opacity-0 animate-fade-in`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] text-muted-foreground font-medium">{title}</p>
          <p className="text-2xl font-bold text-foreground mt-1.5 tabular-nums tracking-tight">{value}</p>
        </div>
        <div className="h-10 w-10 rounded-lg bg-secondary/60 flex items-center justify-center">
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}
