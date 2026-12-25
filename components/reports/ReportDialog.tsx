"use client";

import Dialog from "@/components/ui/Dialog";
import ReportForm from "@/components/reports/ReportForm";
import { api } from "@/lib/api";

/** Laporan hanya bisa dikirim untuk kota domisili, jadi kotanya selalu dari akun. */
export default function ReportDialog({ open, onClose, city, onSent }: { open: boolean; onClose: () => void; city: string; onSent: (message: string) => void }) {
  return (
    <Dialog open={open} onClose={onClose} title={`Lapor kondisi jalan di ${city}`}>
      <ReportForm
        submitLabel="Kirim laporan"
        onSubmit={async (draft) => {
          const result = await api("/api/reports", { method: "POST", body: { ...draft, city } });
          onClose();
          onSent(result.message || "Laporan terkirim.");
        }}
      />
    </Dialog>
  );
}
