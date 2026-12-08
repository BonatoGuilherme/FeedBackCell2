import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-12 w-full min-w-0 rounded-lg border border-line-strong bg-ink px-3.5 text-base text-foreground outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-subtle hover:border-cream focus-visible:border-lime focus-visible:shadow-[0_0_0_3px_var(--accent-soft)] aria-invalid:border-error aria-invalid:shadow-[0_0_0_3px_var(--error-soft)] disabled:cursor-not-allowed disabled:opacity-55",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
