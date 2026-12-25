import Image from "next/image";
import type { ReportType } from "@/lib/db";
import { REPORT_TYPES } from "@/lib/report-meta";
import { cn } from "@/lib/cn";

export default function ReportArt({ type, className, sizes = "96px" }: { type: ReportType; className?: string; sizes?: string }) {
  return <Image src={REPORT_TYPES[type].art} alt="" width={440} height={440} sizes={sizes} className={cn("object-contain", className)} />;
}
