import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-[#22a861] text-white shadow-sm hover:bg-[#1a8a4e] focus-visible:ring-emerald-500",
        outline:
          "border border-stone-200 bg-white text-slate-700 shadow-sm hover:border-emerald-300 hover:bg-emerald-50 hover:text-[#22a861] focus-visible:ring-emerald-400",
        ghost:  "text-slate-600 hover:bg-stone-100 hover:text-slate-900",
        danger: "bg-red-500 text-white shadow-sm hover:bg-red-600 focus-visible:ring-red-400",
        gold:   "bg-amber-400 text-white shadow-sm hover:bg-amber-500 focus-visible:ring-amber-300"
      },
      size: {
        default: "h-10 px-5 py-2",
        sm:      "h-8 rounded-lg px-3.5 text-xs",
        lg:      "h-12 rounded-xl px-8 text-base",
        icon:    "h-10 w-10 rounded-xl"
      }
    },
    defaultVariants: {
      variant: "default",
      size:    "default"
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => {
  return <button className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
});
Button.displayName = "Button";

export { Button, buttonVariants };
