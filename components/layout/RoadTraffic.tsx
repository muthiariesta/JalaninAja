import { cn } from "@/lib/cn";

/** Motor dan angkot yang menyusuri lengkung jalan di kepala halaman. Jalurnya ada di @keyframes susur. */
export default function RoadTraffic() {
  return (
    <div aria-hidden className="road-stage">
      {(["motor", "angkot"] as const).map((name) => (
        <picture key={name} className={cn("road-ride", name === "motor" ? "road-motor" : "road-angkot")}>
          <source media="(prefers-reduced-motion: reduce)" srcSet={`/ilustrasi/ikon-${name}.webp`} />
          { }
          <img src={`/ilustrasi/lapis/ikon-${name}-jalan.webp`} alt="" width={240} height={240} />
        </picture>
      ))}
    </div>
  );
}
