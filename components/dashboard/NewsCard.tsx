import Art from "@/components/ui/Art";
import Avatar from "@/components/ui/Avatar";
import type { WarriorNews } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { TINT } from "@/lib/tint";
import { cn } from "@/lib/cn";

/** Kabar dari lapangan, dibaca seperti obrolan: balon lalu siapa yang bicara. */
export default function NewsCard({ news, city }: { news: WarriorNews[]; city: string }) {
  if (!news.length) return null;
  return (
    <section className={cn("tinted relative mt-6 rounded-[2.25rem] p-4 pt-5", TINT.lilac)}>
      <Art name="toa" sizes="160px" className="absolute -top-10 right-2 size-32" />
      <h2 className="max-w-[60%] pl-2 text-2xl leading-[1.05]">Kabar dari {city}</h2>
      <ul className="mt-5 space-y-5">
        {news.slice(0, 2).map((item) => (
          <li key={item.id}>
            <div className="bubble p-5"><b className="block leading-snug">{item.title}</b><p className="mt-1.5 text-[0.9375rem] whitespace-pre-wrap">{item.body}</p></div>
            <div className="mt-4 flex items-center gap-2.5 pl-2 text-sm"><Avatar avatar={item.author_avatar} className="size-11 rounded-full" /><span><b className="block leading-tight">{item.author_name || "Road Warrior"}</b>{formatDateTime(item.created_at)}</span></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
