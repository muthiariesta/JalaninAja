import Image from "next/image";
import type { ReactNode } from "react";
import { TINT } from "@/lib/tint";
import { cn } from "@/lib/cn";

export default function AuthLayout({ art, title, description, children }: { art: "masuk" | "daftar"; title: string; description: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-[1280px] items-center md:min-h-[calc(100dvh-4rem)] md:grid-cols-2 md:gap-8 md:px-8 md:py-10">
      <Image src={`/ilustrasi/${art}.webp`} alt="" width={1200} height={1200} priority sizes="(min-width: 768px) 560px, 70vw" className="mx-auto h-auto w-[62%] max-w-xl md:w-full" />
      <div className={cn("relative md:mx-auto md:w-full md:max-w-md", TINT[art === "masuk" ? "sun" : "mint"])}>
        <h1 className="folder-tab ml-4 text-3xl md:ml-0">{title}</h1>
        <div className="rounded-t-[2.25rem] bg-[var(--tint)] p-1.5 pb-0 md:rounded-[2.25rem] md:rounded-tl-none md:pb-1.5 md:shadow-pop">
          <div className="rounded-t-[1.9rem] bg-surface px-5 pt-6 pb-10 md:rounded-[1.9rem] md:p-8">
            <p className="mb-6 text-ink-2">{description}</p>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
