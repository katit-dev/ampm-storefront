export function makeChatToken(): string {
  if (!globalThis.crypto?.getRandomValues) throw new Error("Trình duyệt chưa hỗ trợ tạo phiên chat. Vui lòng dùng trình duyệt khác hoặc HTTPS.");
  return Array.from(globalThis.crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, "0")).join("");
}
export function makeChatRequestId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") return globalThis.crypto.randomUUID();
  // HTTP LAN can use getRandomValues even when randomUUID is unavailable.
  if (!globalThis.crypto?.getRandomValues) throw new Error("Không tạo được mã tin nhắn. Vui lòng dùng trình duyệt khác.");
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64; bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join("-");
}
