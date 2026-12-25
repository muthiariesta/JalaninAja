import Card from "@/components/ui/Card";
import type { WarriorNews } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

export default function NewsCard({ news, city }: { news: WarriorNews[]; city: string }) {
  if (!news.length) return null;
  return (
    <Card title={`Kabar lapangan ${city}`}>
      <ul className="space-y-4">
        {news.slice(0, 2).map((item) => (
          <li key={item.id} className="border-l-4 border-sun pl-4">
            <b className="block leading-snug">{item.title}</b>
            <p className="mt-1 text-sm whitespace-pre-wrap text-ink-2">{item.body}</p>
            <p className="mt-1.5 text-xs text-ink-3">{item.author_name || "Road Warrior"}, {formatDateTime(item.created_at)}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
