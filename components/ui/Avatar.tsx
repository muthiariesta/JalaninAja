import Art, { type ArtName } from "@/components/ui/Art";
import { cn } from "@/lib/cn";

const BACK = ["", "bg-[#b9dcff]", "bg-[#b5efd3]", "bg-[#ffe19a]", "bg-[#ddd1ff]", "bg-[#ffcdc4]", "bg-[#cfe8ff]"];
export const AVATARS = [1, 2, 3, 4, 5, 6];

export default function Avatar({ avatar, className = "size-12" }: { avatar?: number | null; className?: string }) {
  const id = avatar && avatar >= 1 && avatar <= 6 ? avatar : 6;
  return <span aria-hidden className={cn("grid shrink-0 place-items-end overflow-hidden rounded-[30%]", BACK[id], className)}><Art name={`ava${id}` as ArtName} className="size-full scale-[1.12] object-bottom" /></span>;
}

export function AvatarPicker({ value, onChange }: { value: number; onChange: (avatar: number) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">Pilih avatar</legend>
      <div className="grid grid-cols-6 gap-2">
        {AVATARS.map((id) => (
          <label key={id} className={cn("relative cursor-pointer rounded-[1.25rem] border-3 p-0.5 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-brand", value === id ? "border-brand" : "border-transparent hover:border-line")}>
            <input type="radio" name="avatar" className="sr-only" aria-label={`Avatar ${id}`} checked={value === id} onChange={() => onChange(id)} />
            <Avatar avatar={id} className="aspect-square size-full" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
