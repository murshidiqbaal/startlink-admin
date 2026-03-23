import React from 'react';
import { cn } from "@/lib/utils";
import { VerificationStatus } from "@/types/database";

interface StatusBadgeProps {
  status: VerificationStatus;
}

export const StatusChip: React.FC<StatusBadgeProps> = ({ status }) => {
  const statusStyles = {
    Pending: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    Approved: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    Rejected: "bg-rose-500/10 text-rose-500 border-rose-500/20",
  };

  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-xs font-semibold border",
      statusStyles[status] || "bg-slate-500/10 text-slate-500 border-slate-500/20"
    )}>
      {status}
    </span>
  );
};
