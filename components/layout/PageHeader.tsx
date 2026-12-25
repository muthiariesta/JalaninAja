import type { ReactNode } from "react";
import SceneBackdrop from "@/components/layout/SceneBackdrop";
import { SCENES, type SceneName } from "@/lib/scene";
import { cn } from "@/lib/cn";

/** Kepala halaman bergambar kota. Isi di bawahnya memakai <Sheet> yang menimpa tepinya. */
export default function PageHeader({ title, description, action, scene = "cerah" }: { title: ReactNode; description?: ReactNode; action?: ReactNode; scene?: SceneName }) {
  return (
    <div className="relative isolate">
      <SceneBackdrop scene={scene} priority className="-z-10" />
      <div className={cn("page flex min-h-[23rem] flex-col items-start gap-4 pt-6 pb-10 md:min-h-[max(24rem,30vw)] md:flex-row md:justify-between md:pt-10", SCENES[scene].dark && "text-white")}>
        <div className="max-w-xl">
          <h1 className="text-[1.75rem] leading-tight font-extrabold md:text-4xl">{title}</h1>
          {description ? <p className={cn("mt-2 max-w-md text-[0.9375rem]", SCENES[scene].dark ? "text-white/90" : "text-ink")}>{description}</p> : null}
        </div>
        {action ? <div className="flex flex-wrap gap-2">{action}</div> : null}
      </div>
    </div>
  );
}

export function Sheet({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("relative -mt-8 rounded-t-sheet bg-canvas pt-6 md:pt-8", className)}><div className="page space-y-5 pb-6 md:space-y-6">{children}</div></div>;
}
