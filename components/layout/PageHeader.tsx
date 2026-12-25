import type { ReactNode } from "react";
import SceneBackdrop from "@/components/layout/SceneBackdrop";
import Art, { type ArtName } from "@/components/ui/Art";
import { SCENES, type SceneName } from "@/lib/scene";
import { TINT, type Tint } from "@/lib/tint";
import { cn } from "@/lib/cn";

type Props = { title: ReactNode; description?: ReactNode; action?: ReactNode };
const CURVE = "M0 78C18 62 30 62 50 78S82 94 100 78";
const MASK = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${CURVE}V0H0Z'/></svg>`)}")`;

/** Kepala halaman berwarna yang tepinya jalan raya. Dua kendaraan ada di puncak dan lembah lengkungnya. */
export default function PageHeader({ title, description, action, tint, art }: Props & { tint: Tint; art: [ArtName, ArtName, ArtName] }) {
  return (
    <div className={cn("relative isolate overflow-x-clip", TINT[tint])}>
      <div aria-hidden className="tinted absolute inset-0 -z-20" style={{ maskImage: MASK, maskSize: "100% 100%" }}>
        <div className="absolute inset-0 bg-[url(/pola-jalan.svg)] bg-[length:520px] opacity-35" />
      </div>
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 -z-10 size-full" fill="none">
        <path d={CURVE} stroke="#fff" strokeWidth="42" vectorEffect="non-scaling-stroke" />
        <path d={CURVE} stroke="#7382ab" strokeWidth="32" vectorEffect="non-scaling-stroke" />
        <path d={CURVE} stroke="#fff3cf" strokeWidth="3" strokeDasharray="16 14" vectorEffect="non-scaling-stroke" />
      </svg>
      <Art name="angkot" className="absolute top-[66%] left-[24.25%] hidden size-24 -translate-x-1/2 -translate-y-[72%] md:block" />
      <Art name="motor" className="absolute top-[90%] left-[75.75%] size-20 -translate-x-1/2 -translate-y-[78%] md:size-22" />
      <div className="page relative flex min-h-[23rem] items-start justify-between pt-7 pb-28 md:min-h-96 md:pt-12">
        <div className="max-w-[calc(100%-7rem)] md:max-w-lg">
          <h1 className="text-[2.1rem] leading-[1.05] md:text-5xl">{title}</h1>
          {description ? <p className="mt-2.5 text-[0.9375rem] md:text-lg">{description}</p> : null}
          {action ? <div className="mt-4 flex flex-wrap gap-2">{action}</div> : null}
        </div>
        <div aria-hidden className="absolute top-3 right-2 w-32 md:static md:mr-6 md:h-56 md:w-96">
          <div className="relative size-full">
            <Art name={art[0]} sizes="224px" priority className="absolute top-0 right-0 size-28 md:right-20 md:size-56" />
            <Art name={art[1]} className="absolute hidden size-28 -rotate-12 md:top-16 md:-left-2 md:block" />
            <Art name={art[2]} className="absolute hidden size-24 rotate-12 md:top-2 md:-right-6 md:block" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Versi bergambar kota, dipakai di beranda Traveler. */
export function SceneHeader({ title, description, action, scene }: Props & { scene: SceneName }) {
  const dark = SCENES[scene].dark;
  return (
    <div className="relative isolate">
      <SceneBackdrop scene={scene} priority className="-z-10" />
      <div className={cn("page min-h-[26rem] pt-6 pb-10 md:min-h-[max(27rem,33vw)] md:pt-10", dark && "text-white")}>
        <h1 className="text-[2.1rem] leading-[1.05] md:text-5xl">{title}</h1>
        {description ? <p className={cn("mt-2 md:text-lg", dark ? "text-white/90" : "text-ink")}>{description}</p> : null}
        {action ? <div className="mt-4 flex flex-wrap gap-2">{action}</div> : null}
      </div>
    </div>
  );
}

/** raised: menimpa tepi gambar kota di atasnya. */
export function Sheet({ children, raised }: { children: ReactNode; raised?: boolean }) {
  return <div className={cn("relative", raised && "canvas-map -mt-9 rounded-t-[2.5rem] pt-5 md:pt-7")}><div className="page space-y-8 pb-14 md:space-y-9 md:pb-20">{children}</div></div>;
}
