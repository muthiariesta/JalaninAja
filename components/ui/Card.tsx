import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type CardProps = { title?: ReactNode; description?: ReactNode; action?: ReactNode; children?: ReactNode; className?: string; id?: string };

export default function Card({ title, description, action, children, className, id }: CardProps) {
  return (
    <section id={id} className={cn("min-w-0 rounded-card border border-line bg-surface p-5 md:p-6", className)}>
      {title ? <SectionHead title={title} description={description} action={action} className="mb-5" /> : null}
      {children}
    </section>
  );
}

export function SectionHead({ title, description, action, className }: { title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-x-4 gap-y-3", className)}>
      <div className="min-w-0">
        <h2 className="text-lg font-bold">{title}</h2>
        {description ? <p className="mt-1 max-w-prose text-sm text-ink-2">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
