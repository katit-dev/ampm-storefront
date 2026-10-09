import { atom } from "jotai";
import { PATHS } from "@/config/paths";

interface ChatLink {
  label: string;
  to: string;
}

export interface DemoChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  link?: ChatLink;
}

// In-memory demo state survives widget dismissal and route changes, until reload.
export const chatMessagesAtom = atom<DemoChatMessage[]>([]);
export const chatDraftAtom = atom("");
export const chatPendingAtom = atom(false);

function createDemoReply(text: string): Omit<DemoChatMessage, "id" | "role"> {
  const normalized = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

  if (/huong dan|cach (dung|su dung)|su dung/.test(normalized)) {
    return {
      text: "Bạn có thể mở trang sản phẩm và chọn mục ‘Hướng dẫn sử dụng’. Một số sản phẩm đang cập nhật nội dung này; hãy đối chiếu hướng dẫn trên bao bì. Bạn muốn xem serum hay mặt nạ?",
      link: { label: "Xem các sản phẩm", to: PATHS.SHOP },
    };
  }
  if (/mat na|mask/.test(normalized)) {
    return {
      text: "PaxMoly có các dòng mặt nạ với nhiều hoạt chất khác nhau. Bạn có thể xem danh mục, đọc thành phần và mô tả của từng sản phẩm trước khi lựa chọn.",
      link: { label: "Khám phá mặt nạ", to: `${PATHS.SHOP}?category=mask` },
    };
  }
  if (/serum|tinh chat/.test(normalized)) {
    return {
      text: "Bạn muốn khám phá serum dưỡng ẩm, chăm sóc da dầu hay cải thiện vẻ xỉn màu? Hãy xem hoạt chất và mô tả trong danh mục serum để tìm hiểu thêm.",
      link: { label: "Khám phá serum", to: `${PATHS.SHOP}?category=serum` },
    };
  }
  if (/thanh toan|gio hang/.test(normalized)) {
    return {
      text: "Bạn có thể mở biểu tượng giỏ hàng để xem sản phẩm đã chọn, sau đó tiếp tục đến trang thanh toán.",
      link: { label: "Xem trang thanh toán", to: PATHS.CHECKOUT },
    };
  }
  return {
    text: "Mình đã nhận được tin nhắn của bạn. Ở chế độ demo, bạn có thể thử hỏi về serum, mặt nạ hoặc hướng dẫn sử dụng để xem phản hồi mẫu.",
  };
}

export const sendDemoChatAtom = atom(null, async (get, set, value: string) => {
  const text = value.trim().slice(0, 1000);
  if (!text || get(chatPendingAtom)) return;

  const userId = get(chatMessagesAtom).length;
  set(chatMessagesAtom, (messages) => [
    ...messages,
    { id: userId, role: "user", text },
  ]);
  set(chatDraftAtom, "");
  set(chatPendingAtom, true);

  // Simulate a response locally; no network request or AI service is used.
  await new Promise<void>((resolve) => window.setTimeout(resolve, 650));
  set(chatMessagesAtom, (messages) => [
    ...messages,
    { id: userId + 1, role: "assistant", ...createDemoReply(text) },
  ]);
  set(chatPendingAtom, false);
});
