import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-display text-xl font-extrabold leading-none transition-[background-color,border-color,box-shadow,color,transform] duration-150 outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-pink disabled:pointer-events-none disabled:opacity-55 cursor-pointer [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // verde ácido chapado; no hover vira osso e sobe 2 px. Desativado fica neutro
        default:
          "bg-lime text-ink hover:-translate-y-0.5 hover:bg-cream active:translate-y-px disabled:bg-surface-soft disabled:text-muted disabled:opacity-100",
        ink: "border border-line-strong bg-ink text-foreground hover:border-lime hover:bg-ink-2 disabled:bg-surface-soft disabled:text-muted disabled:opacity-100",
        outline:
          "border border-line-strong bg-transparent text-foreground hover:-translate-y-0.5 hover:border-cream hover:bg-cream hover:text-ink",
        ghost: "text-foreground hover:bg-surface-soft hover:text-lime",
        link: "font-sans text-base font-semibold text-lime underline underline-offset-4 hover:text-cyan",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3 text-[17px]",
        lg: "h-13 px-6 text-2xl",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
