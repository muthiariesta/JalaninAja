import { Check, Clock, Flag, X } from "@/components/ui/icons";
import { TONE_COLOR, type Tone } from "@/lib/tone";

const ICON = { yellow: Clock, green: Check, red: X, gray: Flag } as const;

/** Lingkaran kecil berwarna dengan ikon, supaya status tidak hanya dibedakan lewat warna. */
export default function StatusIcon({ tone }: { tone?: Tone }) {
  if (!tone || tone === "blue") return null;
  const Icon = ICON[tone];
  return <span aria-hidden className="grid size-4.5 shrink-0 place-items-center rounded-full text-white" style={{ background: TONE_COLOR[tone], color: tone === "yellow" ? "#3d2600" : "#fff" }}><Icon size={11} /></span>;
}
