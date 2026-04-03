import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full text-xs font-semibold tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default:   "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
        secondary: "bg-stone-100 text-slate-600 ring-1 ring-stone-200",
        success:   "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
        gold:      "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
        danger:    "bg-red-50 text-red-600 ring-1 ring-red-200"
      },
      size: {
        default: "px-2.5 py-0.5",
        sm:      "px-2 py-0.5 text-[11px]",
        lg:      "px-3 py-1 text-sm"
      }
    },
    defaultVariants: {
      variant: "default",
      size:    "default"
    }
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}
