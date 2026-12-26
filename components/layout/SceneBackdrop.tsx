import Image from "next/image";
import type { CSSProperties } from "react";
import { SCENES, spriteBox, type SceneName, type SpriteName } from "@/lib/scene";
import { cn } from "@/lib/cn";

type Mover = { name: SpriteName; seconds: number; offset: number; rest: number; scale?: number; top?: number };

/** Dua lajur. Kendaraan dalam satu lajur punya kecepatan sama supaya tidak saling tembus. */
const FAR: Mover[] = [{ name: "bus", seconds: 34, offset: 0.42, rest: 22 }, { name: "sedan", seconds: 34, offset: 0.9, rest: 62 }];
const NEAR: Mover[] = [{ name: "motor", seconds: 24, offset: 0.4, rest: 38 }, { name: "angkot", seconds: 24, offset: 0.72, rest: 70 }, { name: "mobil", seconds: 24, offset: 0.05, rest: 4 }];
const CLOUDS: Mover[] = [{ name: "awan", seconds: 150, offset: 0.25, rest: 12, top: 4 }, { name: "awan", seconds: 110, offset: 0.55, rest: 44, scale: 0.72, top: 13 }, { name: "awan", seconds: 130, offset: 0.8, rest: 74, scale: 1.15, top: 1 }];
const HEAVY: Mover[] = [...CLOUDS, { name: "awan", seconds: 120, offset: 0.03, rest: 0, scale: 1.3, top: 5 }, { name: "awan", seconds: 140, offset: 0.42, rest: 30, scale: 1.2, top: 9 }];
const RIPPLES = [[8, 91, 0], [19, 94, 0.5], [31, 90, 0.9], [44, 93.5, 0.25], [56, 91, 0.7], [67, 94, 1.05], [79, 90.5, 0.4], [91, 93, 0.8]];

function Movers({ items, light, className }: { items: Mover[]; light: string; className: string }) {
  return items.map((item, index) => {
    const box = spriteBox(item.name, light);
    const style = { "--rest": item.rest, width: `${box.width * (item.scale || 1)}%`, top: `${item.top ?? box.top}%`, animationDuration: `${item.seconds}s`, animationDelay: `${-item.seconds * item.offset}s` } as CSSProperties;
     
    return <span key={index} className={cn("scene-mover", className)} style={style}><img src={`/ilustrasi/lapis/${item.name}-${light}.webp`} alt="" width={box.w} height={box.h} className={className === "scene-cloud" ? undefined : "scene-bob"} /></span>;
  });
}

/** Langit dari CSS, kota dari render 3D, lalu awan, kendaraan, dan hujan yang bergerak. Induknya harus relative. */
export default function SceneBackdrop({ scene, priority, className }: { scene: SceneName; priority?: boolean; className?: string }) {
  const { src, front, sky, light, cloud, rain, storm } = SCENES[scene];
  return (
    <div aria-hidden className={cn("scene absolute inset-0 overflow-hidden", className)} style={{ background: sky }}>
      <div className="scene-stage">
        <Movers items={rain ? HEAVY : CLOUDS} light={cloud} className="scene-cloud" />
        <Image src={src} alt="" fill priority={priority} sizes="(min-width: 768px) 100vw, 1300px" className="object-cover" />
        <Movers items={FAR} light={light} className="scene-left" />
        <Movers items={NEAR} light={light} className="scene-right" />
        <Image src={front} alt="" fill priority={priority} sizes="(min-width: 768px) 100vw, 1300px" className="object-cover" />
        {rain ? RIPPLES.map(([left, top, delay]) => <i key={left} className="scene-ripple" style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${-delay}s` }} />) : null}
      </div>
      {rain ? <><i className={cn("scene-rain scene-rain-far", storm && "scene-rain-hard")} /><i className={cn("scene-rain", storm && "scene-rain-hard")} /></> : null}
      {storm ? <i className="scene-flash" /> : null}
    </div>
  );
}
