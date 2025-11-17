import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
  children: React.ReactNode;
}

export function ScrollArea({ className, children, ...props }: ScrollAreaProps) {
  return (
    <div
      className={cn(
        "overflow-y-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
