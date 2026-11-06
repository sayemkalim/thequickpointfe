import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-skeleton-wave rounded-md bg-[#C2AC85]",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
