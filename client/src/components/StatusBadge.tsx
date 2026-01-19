import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle, Clock, Plane } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  isOverdue?: boolean;
  className?: string;
}

export function StatusBadge({ status, isOverdue, className }: StatusBadgeProps) {
  if (isOverdue) {
    return (
      <div className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider animate-pulse",
        "bg-red-100 text-red-700 border border-red-200",
        className
      )}>
        <AlertTriangle className="w-3.5 h-3.5" />
        Overdue
      </div>
    );
  }

  const styles = {
    "Scheduled": "bg-slate-100 text-slate-600 border-slate-200",
    "In Flight": "bg-amber-50 text-amber-700 border-amber-200",
    "Arrived": "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  const icons = {
    "Scheduled": Clock,
    "In Flight": Plane,
    "Arrived": CheckCircle,
  };

  const currentStyle = styles[status as keyof typeof styles] || styles["Scheduled"];
  const Icon = icons[status as keyof typeof icons] || Clock;

  return (
    <div className={cn(
      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border",
      currentStyle,
      className
    )}>
      <Icon className="w-3.5 h-3.5" />
      {status}
    </div>
  );
}
