import Image from "next/image";
import { SCENES, type SceneName } from "@/lib/scene";
import { cn } from "@/lib/cn";

/** Langit dari CSS, kota dari render 3D transparan. Induknya harus relative. */
export default function SceneBackdrop({ scene, priority, className }: { scene: SceneName; priority?: boolean; className?: string }) {
  const { src, sky } = SCENES[scene];
  return (
    <div aria-hidden className={cn("absolute inset-0 overflow-hidden", className)} style={{ background: sky }}>
      <Image src={src} alt="" fill priority={priority} sizes="(min-width: 768px) 100vw, 1300px" className="object-cover object-[47%_100%] md:object-[50%_100%]" />
    </div>
  );
}
