import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type EmptyArt = "peta" | "favorit" | "kunci" | "rencana" | "warrior";

export default function EmptyState({ art, title, children, action, className }: { art: EmptyArt; title: string; children?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center px-4 py-6 text-center", className)}>
      <Image src={`/ilustrasi/objek-${art}.webp`} alt="" width={480} height={480} className="mb-3 size-40 object-contain" />
      <p className="font-display text-xl">{title}</p>
      {children ? <p className="mt-1 max-w-sm text-sm text-ink-2">{children}</p> : null}
      {action ? <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}
