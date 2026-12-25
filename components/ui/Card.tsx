import type { ReactNode } from "react";
import Art, { type ArtName } from "@/components/ui/Art";
import { TINT, type Tint } from "@/lib/tint";
import { cn } from "@/lib/cn";

type CardProps = { title?: ReactNode; description?: ReactNode; action?: ReactNode; children?: ReactNode; className?: string; id?: string; tint?: Tint; art?: ArtName };

/** Kartu berbentuk map folder. Judul ada di tab, ikon 3D mengintip dari belakang. */
export default function Card({ title, description, action, children, className, id, tint = "sky", art }: CardProps) {
  if (!title) return <section id={id} className={cn("min-w-0 rounded-sheet bg-surface p-5 shadow-float md:p-7", className)}>{children}</section>;
  return (
    <section id={id} className={cn("relative isolate min-w-0 pt-2", TINT[tint], className)}>
      {art ? <Art name={art} sizes="112px" className="absolute top-[-1.4rem] right-6 -z-10 size-24" /> : null}
      <h2 className="folder-tab text-lg leading-tight text-[var(--tint-ink)] md:text-xl">{title}</h2>
      <div className="rounded-sheet rounded-tl-none bg-[var(--tint)] p-1.5 shadow-float">
        <div className="rounded-[1.65rem] bg-surface p-4 md:p-6">
          {description || action ? (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
              {description ? <p className="max-w-prose min-w-0 flex-1 basis-44 text-sm text-ink-2">{description}</p> : null}
              {action}
            </div>
          ) : null}
          {children}
        </div>
      </div>
    </section>
  );
}
