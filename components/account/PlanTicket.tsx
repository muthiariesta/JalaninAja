import Art from "@/components/ui/Art";
import Button, { ButtonLink } from "@/components/ui/Button";
import { Pencil, Trash2 } from "@/components/ui/icons";
import type { TravelPlan } from "@/lib/db";
import { countdown, formatDateTime } from "@/lib/format";
import { TINT } from "@/lib/tint";
import { cn } from "@/lib/cn";

/** Rencana perjalanan dalam bentuk tiket, sobekannya berisi aksi. */
export default function PlanTicket({ plan, now, onEdit, onDelete }: { plan: TravelPlan; now: number; onEdit: () => void; onDelete: () => void }) {
  return (
    <article className={cn("ticket tinted flex rounded-[1.6rem] [--stub:4.5rem]", TINT.sun)}>
      <div className="min-w-0 flex-1 p-5 pr-3">
        <p className="text-sm font-semibold text-[var(--tint-ink)]">{countdown(plan.departure_at, now)}</p>
        <div className="mt-1 font-display text-2xl leading-tight">
          <p>{plan.origin_city}</p>
          <div className="my-1 flex items-center" aria-label="ke"><Art name="angkot" className="size-9 shrink-0" /><span className="h-0 flex-1 border-t-3 border-dashed border-[var(--tint-ink)]/40" /><Art name="pin" className="size-8 shrink-0" /></div>
          <p className="text-right">{plan.destination_city}</p>
        </div>
        <p className="mt-2 text-sm">{formatDateTime(plan.departure_at)}</p>
        {plan.note ? <p className="text-sm text-ink-2">{plan.note}</p> : null}
        <ButtonLink href={`/dashboard?city=${encodeURIComponent(plan.destination_city)}`} variant="outline" className="mt-4">Cek tujuan</ButtonLink>
      </div>
      <div className="flex w-[4.5rem] shrink-0 flex-col items-center justify-center gap-3 border-l-3 border-dashed border-[var(--tint-ink)]/35">
        <Button variant="outline" size="icon" aria-label={`Edit rencana ke ${plan.destination_city}`} onClick={onEdit} icon={<Pencil size={18} />} />
        <Button variant="outline" size="icon" aria-label={`Hapus rencana ke ${plan.destination_city}`} onClick={onDelete} icon={<Trash2 size={18} />} />
      </div>
    </article>
  );
}
