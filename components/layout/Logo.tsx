import Art from "@/components/ui/Art";

/** Huruf J-nya adalah jalan 3D, sisanya menyambung sebagai tulisan. */
export default function Logo() {
  return (
    <span className="flex items-end" role="img" aria-label="JalaninAja">
      <Art name="logo" priority className="mr-1.5 h-11 w-auto" />
      <span aria-hidden className="mb-1 font-display text-[1.6rem] leading-none">alaninaja</span>
    </span>
  );
}
