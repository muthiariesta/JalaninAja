const MAX_SIDE = 1280;
const MAX_LENGTH = 800_000; // sedikit di bawah batas server

/** Mengecilkan foto di browser supaya foto kamera HP tetap lolos batas ukuran server. */
export async function readPhoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("File harus berupa gambar.");
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("Foto tidak bisa dibaca. Coba pakai format JPG atau PNG.");
  const canvas = document.createElement("canvas");
  let side = MAX_SIDE;
  for (let attempt = 0; attempt < 5; attempt++) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", 0.8);
    if (url.length <= MAX_LENGTH) return url;
    side = Math.round(side * 0.75);
  }
  throw new Error("Foto terlalu besar. Pilih foto lain.");
}
