import { cn } from "@/lib/utils";

const variants = {
  Pending: "bg-warning/15 text-warning border-warning/20",
  Approved: "bg-success/15 text-success border-success/20",
  Rejected: "bg-destructive/15 text-destructive border-destructive/20",
  Active: "bg-primary/15 text-primary border-primary/20",
  Archived: "bg-muted text-muted-foreground border-border",
} as const;

export function StatusBadge({ status }: { status: string }) {
  const variant = variants[status as keyof typeof variants] ?? variants.Active;
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border", variant)}>
      {status}
    </span>
  );
}
