import Image from "next/image";
import { SPRITES } from "@/lib/scene";
import { cn } from "@/lib/cn";

const SIZE = { hero: [1800, 1408], masuk: [1200, 1200], daftar: [1200, 1200] } as const;

/** Ilustrasi diam dengan lapisan animasi kendaraan di atasnya. Animasinya berhenti kalau pengunjung memilih sedikit gerakan. */
export default function LiveArt({ name, alt = "", sizes, priority, className }: { name: keyof typeof SIZE; alt?: string; sizes: string; priority?: boolean; className?: string }) {
  const [width, height] = SIZE[name];
  const box = SPRITES[name];
  return (
    <div className={cn("relative", className)}>
      <Image src={`/ilustrasi/${name}-latar.webp`} alt={alt} width={width} height={height} priority={priority} sizes={sizes} className="h-auto w-full" />
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={`/ilustrasi/lapis/${name}-diam.webp`} />
        { }
        <img fetchPriority="low" src={`/ilustrasi/lapis/${name}-jalan.webp`} alt="" width={box.w} height={box.h} className="pointer-events-none absolute" style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` }} />
      </picture>
    </div>
  );
}
