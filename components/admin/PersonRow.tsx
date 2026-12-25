import type { ReactNode } from "react";
import Avatar from "@/components/ui/Avatar";

export default function PersonRow({ name, avatar, meta, badge, note, children }: { name: string; avatar?: number; meta: ReactNode; badge?: ReactNode; note?: ReactNode; children?: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0">
      <Avatar avatar={avatar} />
      <div className="min-w-0 flex-1 basis-52">
        <p className="flex flex-wrap items-center gap-2 font-bold">{name}{badge}</p>
        <p className="text-sm break-words text-ink-2">{meta}</p>
        {note ? <p className="mt-1.5 text-sm">{note}</p> : null}
      </div>
      {children ? <div className="flex gap-2">{children}</div> : null}
    </li>
  );
}
