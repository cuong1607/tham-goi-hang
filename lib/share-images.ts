// ============================================================
// Chia sẻ ảnh qua Web Share API (Zalo, Messenger, ...) — client-only
// ============================================================

export type ShareableImage = {
  imageBase64: string | null;
  fileName: string;
};

export type ShareResult = "shared" | "cancelled" | "unsupported" | "error";

function base64ToFile(b64: string, fileName: string, type = "image/jpeg"): File {
  const byteChars = atob(b64);
  const bytes = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) bytes[i] = byteChars.charCodeAt(i);
  const name = /\.(jpe?g)$/i.test(fileName) ? fileName : `${fileName}.jpg`;
  return new File([bytes], name, { type });
}

/**
 * Mở bảng chia sẻ của hệ điều hành với các ảnh đã chọn → chọn Zalo để gửi.
 * Phải gọi trực tiếp trong onClick (không await gì trước đó) để giữ user gesture.
 */
export async function shareImages(items: ShareableImage[], title?: string): Promise<ShareResult> {
  if (typeof navigator === "undefined" || !navigator.share || !navigator.canShare) return "unsupported";

  const files = items
    .filter((it): it is ShareableImage & { imageBase64: string } => !!it.imageBase64)
    .map(it => base64ToFile(it.imageBase64, it.fileName));
  if (files.length === 0) return "error";

  if (!navigator.canShare({ files })) return "unsupported";

  try {
    // Không truyền `text`: một số app (kể cả Zalo trên Android) chỉ nhận text và bỏ ảnh khi có cả hai
    await navigator.share({ files, title });
    return "shared";
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
    console.error("shareImages failed:", err);
    return "error";
  }
}
