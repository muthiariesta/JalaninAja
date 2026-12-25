import Image from "next/image";
import { cn } from "@/lib/cn";

export type ArtName =
  | "tetes" | "kincir" | "teropong" | "uv" | "rumah" | "pin" | "peta" | "helm" | "perisai" | "toa" | "sirene" | "jam" | "lampu" | "daun" | "piala" | "bintang" | "koper"
  | "papan" | "centang" | "silang" | "orang" | "kalender" | "pintu" | "logo" | "angkot" | "motor" | "bus"
  | "w-cerah" | "w-malam" | "w-awan" | "w-cerah-awan" | "w-hujan" | "w-petir" | "w-kabut"
  | "ava1" | "ava2" | "ava3" | "ava4" | "ava5" | "ava6";

/** Ikon 3D buatan sendiri, sumbernya di art/icons.py. */
export default function Art({ name, className, sizes = "96px", priority }: { name: ArtName; className?: string; sizes?: string; priority?: boolean }) {
  return <Image src={`/ilustrasi/ikon-${name}.webp`} alt="" width={320} height={320} sizes={sizes} priority={priority} className={cn("pointer-events-none object-contain select-none", className)} />;
}
