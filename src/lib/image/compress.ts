"use client";

/**
 * Compresses an uploaded image file to WebP on the client before sending
 * to Supabase Storage (keeps Free Tier 1 GB storage healthy & mobile loads fast).
 */
export async function compressImageToWebP(
  file: File,
  maxWidth = 1400,
  quality = 0.82
): Promise<{ dataUrl: string; blob: Blob; sizeBytes: number }> {
  const bitmap = await createImageBitmap(file);
  const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("เบราว์เซอร์ไม่รองรับการย่อขนาดภาพ");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("แปลงภาพเป็น WebP ไม่สำเร็จ"))),
      "image/webp",
      quality
    );
  });

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("อ่านไฟล์ภาพไม่สำเร็จ"));
    reader.readAsDataURL(blob);
  });

  return { dataUrl, blob, sizeBytes: blob.size };
}
