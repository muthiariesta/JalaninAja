"use client";

import { useState } from "react";
import { Camera } from "@/components/ui/icons";
import { errorText } from "@/lib/api";
import { readPhoto } from "@/lib/image";

export default function PhotoField({ value, onChange }: { value: string | null | undefined; onChange: (dataUrl: string) => void }) {
  const [error, setError] = useState("");
  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold">Foto kondisi jalan</span>
      <label className="relative flex min-h-32 cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-tile border-2 border-dashed border-[#b9cfe6] bg-canvas p-4 text-center text-sm text-ink-2 focus-within:border-brand hover:border-brand">
        {value ? (
           
          <img src={value} alt="Foto yang akan dikirim" className="absolute inset-0 size-full object-cover" />
        ) : (
          <><Camera size={24} className="text-brand" /><b className="text-ink">Ambil atau pilih foto</b>Wajib ada supaya laporan bisa diperiksa</>
        )}
        {value ? <span className="absolute right-2 bottom-2 rounded-full bg-ink/85 px-3 py-1.5 text-xs font-semibold text-white">Ganti foto</span> : null}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            try { onChange(await readPhoto(file)); setError(""); } catch (reason) { setError(errorText(reason)); }
          }}
        />
      </label>
      {error ? <p role="alert" className="mt-1.5 text-sm text-coral-ink">{error}</p> : null}
    </div>
  );
}
