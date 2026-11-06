import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-skeleton-wave rounded-md bg-[#DBC8AB]",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
