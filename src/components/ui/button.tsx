import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-xs font-semibold tracking-wide transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#990000] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary:
          "bg-[#990000] text-white hover:bg-[#800000] shadow-sm uppercase tracking-wider",
        secondary:
          "bg-[#FFF4B8] text-[#29231F] hover:bg-[#ffe980] border border-[#E8DCC8] shadow-2xs",
        accent:
          "bg-[#29231F] text-[#F5EBD8] hover:bg-[#1a1715] shadow-sm uppercase tracking-wider",
        outline:
          "border border-[#29231F] text-[#29231F] bg-transparent hover:bg-[#29231F] hover:text-[#FFFCF5]",
        outlineCrimson:
          "border border-[#990000] text-[#990000] bg-transparent hover:bg-[#990000] hover:text-white",
        ghost:
          "text-[#29231F] hover:bg-[#EFE4D0]/60 hover:text-[#990000]",
        card:
          "bg-[#FFFCF5] text-[#29231F] border border-[#E8DCC8] hover:border-[#990000] hover:bg-white shadow-2xs",
        destructive:
          "bg-red-700 text-white hover:bg-red-800",
      },
      size: {
        default: "h-11 px-6 rounded-full text-xs",
        sm: "h-8.5 rounded-full px-4 text-[11px]",
        lg: "h-13 rounded-full px-8 text-xs font-bold",
        icon: "h-9 w-9 p-0 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
