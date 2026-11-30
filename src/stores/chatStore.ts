import { atom } from "jotai";
import { chatConfigured, chatRequest, chatSessionKey, type ChatThread } from "@/apis/chat.service";
import { makeChatToken, makeChatRequestId } from "@/utils/chat-identity";
type Attempt = { text: string; requestId: string; handoff: boolean };
const sessionAtom = atom("");
const versionAtom = atom(0);
const lastAttemptAtom = atom<Attempt | null>(null);
export const chatThreadAtom = atom<ChatThread | null>(null);
export const chatDraftAtom = atom("");
export const chatPendingAtom = atom(false);
export const chatLoadingAtom = atom(false);
export const chatPendingTextAtom = atom("");
export const chatErrorAtom = atom("");
export const chatCanRetryAtom = atom(get => Boolean(get(lastAttemptAtom)));
const messageError = (error: unknown) => error instanceof Error ? error.message : "Không thể kết nối chat. Vui lòng thử lại.";
const getSessionAtom = atom(null, (get, set) => {
  if (get(sessionAtom)) return get(sessionAtom);
  let saved = "";
  try { saved = localStorage.getItem(chatSessionKey) || ""; } catch { /* In-memory fallback. */ }
  const token = /^[a-f0-9]{64}$/.test(saved) ? saved : makeChatToken();
  set(sessionAtom, token);
  try { localStorage.setItem(chatSessionKey, token); } catch { /* In-memory fallback. */ }
  return token;
});
export const loadChatAtom = atom(null, async (get, set, showError: boolean = false) => {
  if (!chatConfigured || get(chatPendingAtom) || get(chatLoadingAtom)) return;
  const version = get(versionAtom) + 1;
  set(versionAtom, version); set(chatLoadingAtom, true);
  try {
    const token = set(getSessionAtom);
    const thread = await chatRequest(token);
    if (get(versionAtom) === version) {
      set(chatThreadAtom, thread);
      if (!get(lastAttemptAtom)) set(chatErrorAtom, "");
    }
  } catch (error) {
    if (showError && get(versionAtom) === version) set(chatErrorAtom, messageError(error));
  } finally {
    if (get(versionAtom) === version) set(chatLoadingAtom, false);
  }
});
export const newChatAtom = atom(null, (get, set) => {
  if (!chatConfigured || get(chatPendingAtom)) return;
  try {
    const token = makeChatToken();
    set(versionAtom, get(versionAtom) + 1); set(chatLoadingAtom, false);
    set(sessionAtom, token); set(chatThreadAtom, null); set(lastAttemptAtom, null); set(chatDraftAtom, ""); set(chatErrorAtom, "");
    try { localStorage.setItem(chatSessionKey, token); } catch { /* In-memory fallback. */ }
    void set(loadChatAtom, true);
  } catch (error) { set(chatErrorAtom, messageError(error)); }
});
export const sendChatAtom = atom(null, async (get, set, value: string, handoff: boolean = false) => {
  const text = value.trim().slice(0, 1000);
  if (!chatConfigured || !text || get(chatPendingAtom)) return;
  const previous = get(lastAttemptAtom), version = get(versionAtom) + 1;
  set(versionAtom, version); set(chatLoadingAtom, false);
  set(chatPendingAtom, true); set(chatErrorAtom, ""); set(chatPendingTextAtom, text);
  try {
    const token = set(getSessionAtom);
    const message = previous?.text === text && previous.handoff === handoff
      ? previous : { text, handoff, requestId: makeChatRequestId() };
    set(lastAttemptAtom, message);
    if (!handoff) set(chatDraftAtom, "");
    const thread = await chatRequest(token, message);
    if (get(versionAtom) === version) { set(chatThreadAtom, thread); set(lastAttemptAtom, null); }
  } catch (error) {
    if (get(versionAtom) === version) {
      if (!handoff) set(chatDraftAtom, text);
      set(chatErrorAtom, messageError(error));
    }
  } finally {
    if (get(versionAtom) === version) {
      set(chatPendingTextAtom, ""); set(chatPendingAtom, false);
      void set(loadChatAtom);
    }
  }
});
export const retryChatAtom = atom(null, (get, set) => {
  const attempt = get(lastAttemptAtom);
  if (attempt) return set(sendChatAtom, attempt.text, attempt.handoff);
  return set(loadChatAtom, true);
});
