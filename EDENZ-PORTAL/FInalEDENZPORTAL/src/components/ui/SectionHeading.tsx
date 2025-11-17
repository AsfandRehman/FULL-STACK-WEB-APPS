import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  children: React.ReactNode;
  center?: boolean;
  className?: string;
}

export default function SectionHeading({
  children,
  center = false,
  className = "",
}: SectionHeadingProps) {
  return (
    <h2
      className={cn(
        "text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight",
        center ? "text-center" : "text-left",
        className
      )}
    >
      {children}
    </h2>
  );
}
