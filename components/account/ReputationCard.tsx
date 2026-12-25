import type { ReactNode } from "react";
import Card from "@/components/ui/Card";
import { MIN_WARRIOR_REPUTATION } from "@/lib/roles";

export default function ReputationCard({ reputation, children }: { reputation: number; children?: ReactNode }) {
  const missing = Math.max(0, MIN_WARRIOR_REPUTATION - reputation);
  return (
    <Card tint="mint" art="helm" title="Menuju Road Warrior">
      <div className="flex items-baseline justify-between text-sm"><span><b className="font-display text-4xl font-normal">{reputation}</b> poin</span><span className="text-ink-2">Target {MIN_WARRIOR_REPUTATION}</span></div>
      <div className="mt-2 h-5 rounded-full p-1 bg-[#e6eff8]" role="progressbar" aria-label="Reputasi" aria-valuenow={Math.min(reputation, MIN_WARRIOR_REPUTATION)} aria-valuemin={0} aria-valuemax={MIN_WARRIOR_REPUTATION}>
        <div className="h-full rounded-full bg-sun" style={{ width: `${Math.min(100, (reputation / MIN_WARRIOR_REPUTATION) * 100)}%` }} />
      </div>
      <p className="mt-3 text-sm text-ink-2">{missing ? `Kurang ${missing} poin lagi. Kirim laporan dan tunggu diverifikasi untuk menambah poin.` : "Poin kamu sudah cukup untuk mengajukan diri."}</p>
      {children}
    </Card>
  );
}
