import ReportArt from "@/components/reports/ReportArt";
import type { Report } from "@/lib/db";
import { hasRealPhoto, REPORT_TYPES } from "@/lib/report-meta";
import { cn } from "@/lib/cn";

/** Foto asli bila ada, kalau tidak ilustrasi jenis laporannya. */
export default function ReportPhoto({ report, className }: { report: Report; className?: string }) {
  if (hasRealPhoto(report.photo_url)) {
     
    return <img src={report.photo_url} alt={`Foto ${REPORT_TYPES[report.type].label.toLowerCase()} di ${report.location}`} className={cn("object-cover", className)} />;
  }
  return <span className={cn("grid place-items-center", className)} style={{ background: REPORT_TYPES[report.type].back }}><ReportArt type={report.type} sizes="240px" className="size-[88%]" /></span>;
}
