import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-md",
        destructive: "bg-red-600 text-white hover:bg-red-700",
        outline: "border border-violet-200 bg-white hover:bg-violet-50 text-violet-700",
        secondary: "bg-violet-100 text-violet-900 hover:bg-violet-200",
        ghost: "hover:bg-violet-50 text-slate-600",
        link: "text-violet-700 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-xl px-3",
        lg: "h-11 rounded-xl px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, ...props }, ref) => {
    if (asChild && props.children) {
      const child = React.Children.only(props.children as React.ReactElement<Record<string, unknown>>);
      const childProps = child.props as Record<string, unknown>;
      return React.cloneElement(child as React.ReactElement, {
        className: cn(buttonVariants({ variant, size }), (childProps.className as string) ?? "", className),
        ref,
      } as unknown as Record<string, unknown>);
    }
    return <button className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";
export { Button, buttonVariants };
