import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase transition-colors focus:outline-none",
  {
    variants: {
      variant: {
        default:
          "bg-[#FFFCF5] text-[#29231F] border border-[#E8DCC8]",
        primary:
          "bg-[#990000] text-white",
        accent:
          "bg-[#FFF4B8] text-[#29231F] border border-[#E8DCC8]",
        success:
          "bg-emerald-50 text-emerald-800 border border-emerald-200",
        warning:
          "bg-amber-50 text-amber-800 border border-amber-200",
        outline:
          "text-[#6F665C] border border-[#E8DCC8] bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
