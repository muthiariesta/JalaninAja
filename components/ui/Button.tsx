import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/cn";

const VARIANT = {
  primary: "bg-brand text-white hover:bg-brand-deep",
  soft: "bg-brand-soft text-brand-deep hover:bg-[#d5e4fd]",
  outline: "border border-line bg-surface text-ink hover:border-[#b9cbe0] hover:bg-canvas",
  ghost: "text-ink-2 hover:bg-brand-soft hover:text-brand-deep",
  danger: "bg-coral text-white hover:bg-coral-ink",
  "danger-soft": "bg-coral-soft text-coral-ink hover:bg-[#fbd6d1]",
  success: "bg-leaf text-white hover:bg-leaf-ink",
};
const SIZE = {
  md: "min-h-11 px-5 text-[0.9375rem]",
  lg: "min-h-13 px-7 text-base",
  icon: "size-11 shrink-0",
};

type Style = { variant?: keyof typeof VARIANT; size?: keyof typeof SIZE; icon?: ReactNode; loading?: boolean };

function styles({ variant = "primary", size = "md" }: Style, className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
    VARIANT[variant], SIZE[size], className,
  );
}

export default function Button({ variant, size, icon, loading, className, children, disabled, type = "button", ...rest }: Style & ComponentProps<"button">) {
  return (
    <button type={type} disabled={disabled || loading} className={styles({ variant, size }, className)} {...rest}>
      {loading ? <LoaderCircle size={18} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, icon, className, children, ...rest }: Omit<Style, "loading"> & ComponentProps<typeof Link>) {
  return <Link className={styles({ variant, size }, className)} {...rest}>{icon}{children}</Link>;
}
