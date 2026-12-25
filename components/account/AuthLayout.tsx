import Image from "next/image";
import type { ReactNode } from "react";

export default function AuthLayout({ art, title, description, children }: { art: "masuk" | "daftar"; title: string; description: string; children: ReactNode }) {
  return (
    <div className="bg-[linear-gradient(#bfe0fb,#e6f4fe_60%,var(--color-canvas))] md:bg-[linear-gradient(#bfe0fb,#e6f4fe)]">
      <div className="mx-auto grid max-w-[1280px] items-center md:min-h-[calc(100dvh-4rem)] md:grid-cols-2 md:gap-8 md:px-8 md:py-10">
        <Image src={`/ilustrasi/${art}.webp`} alt="" width={1200} height={1200} priority sizes="(min-width: 768px) 560px, 70vw" className="mx-auto h-auto w-[68%] max-w-xl md:w-full" />
        <div className="relative rounded-t-sheet bg-surface px-5 pt-7 pb-10 shadow-float md:mx-auto md:w-full md:max-w-md md:rounded-sheet md:p-9">
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 mb-6 text-ink-2">{description}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
