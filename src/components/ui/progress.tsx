import * as React from "react";
import { cn } from "@/lib/utils";

export function Progress({ value = 0, className, ...props }: React.HTMLAttributes<HTMLDivElement> & { value?: number }) {
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-violet-100", className)} {...props}>
      <div className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
