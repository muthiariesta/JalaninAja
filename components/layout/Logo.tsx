import { Route } from "lucide-react";

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-[0.7rem] bg-brand text-white"><Route size={20} strokeWidth={2.4} /></span>
      <span className="text-lg font-extrabold tracking-tight">JalaninAja</span>
    </span>
  );
}
