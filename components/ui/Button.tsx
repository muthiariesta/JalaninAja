import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Spinner } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const VARIANT = {
  primary: "bg-brand text-white [--edge:#1a45b0] hover:bg-[#2f6cf5]",
  soft: "bg-[#d6e7ff] text-brand-deep [--edge:#aecbf5] hover:bg-[#c8deff]",
  outline: "bg-surface text-ink ring-2 ring-[#dfe9f4] ring-inset [--edge:#c9d9ea] hover:bg-[#f6fafe]",
  ghost: "text-ink-2 [--edge:transparent] hover:bg-brand-soft hover:text-brand-deep",
  danger: "bg-coral text-white [--edge:#96281d] hover:bg-[#df5043]",
  "danger-soft": "bg-[#ffdcd6] text-coral-ink [--edge:#f3b3a9] hover:bg-[#ffd0c8]",
  success: "bg-leaf text-white [--edge:#11593a] hover:bg-[#239860]",
};
const SIZE = {
  md: "min-h-11 px-5 text-[0.9375rem]",
  lg: "min-h-13 px-7 text-base",
  icon: "size-11 shrink-0",
};

type Style = { variant?: keyof typeof VARIANT; size?: keyof typeof SIZE; icon?: ReactNode; loading?: boolean };

function styles({ variant = "primary", size = "md" }: Style, className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap shadow-[0_4px_0_var(--edge)] transition duration-100 active:translate-y-[3px] active:shadow-[0_1px_0_var(--edge)] disabled:pointer-events-none disabled:opacity-50",
    VARIANT[variant], SIZE[size], className,
  );
}

export default function Button({ variant, size, icon, loading, className, children, disabled, type = "button", ...rest }: Style & ComponentProps<"button">) {
  return (
    <button type={type} disabled={disabled || loading} className={styles({ variant, size }, className)} {...rest}>
      {loading ? <Spinner size={18} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, icon, className, children, ...rest }: Omit<Style, "loading"> & ComponentProps<typeof Link>) {
  return <Link className={styles({ variant, size }, className)} {...rest}>{icon}{children}</Link>;
}
