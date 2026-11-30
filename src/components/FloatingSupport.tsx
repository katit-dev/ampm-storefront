import { chatConfigured } from "@/apis/chat.service";
import { useEffect, useId, useRef, useState } from "react";
import { FiMessageCircle, FiPhone, FiX } from "react-icons/fi";
import { CONTACT } from "@/config/contact";
import AiChatPanel from "@/components/AiChatPanel";
import { previewEnabled } from "@/hooks/data/cmsPreview";

export default function FloatingSupport() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyOpen = useRef(false);

  useEffect(() => {
    if (open) {
      closeRef.current?.focus({ preventScroll: true });
    } else if (previouslyOpen.current) {
      triggerRef.current?.focus({ preventScroll: true });
    }
    previouslyOpen.current = open;
  }, [open]);

  function closeChat() {
    setOpen(false);
  }

  const chatVisible = chatConfigured || (import.meta.env.DEV && !previewEnabled);
  if (!chatVisible && !CONTACT.phone) return null;
  return (
    <div
      className={open ? "floating-support is-open" : "floating-support"}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          closeChat();
        }
      }}
    >
      {open && chatVisible && <AiChatPanel id={id} onClose={closeChat} closeRef={closeRef} />}
      {!open && CONTACT.phone && (
        <a
          className="floating-support__button floating-support__button--phone"
          href={CONTACT.phoneHref}
          aria-label={`Gọi AMPM ${CONTACT.phone}`}
        >
          <FiPhone aria-hidden="true" />
          <span className="floating-support__tooltip">{CONTACT.phone}</span>
        </a>
      )}
      {chatVisible && <button
        ref={triggerRef}
        className="floating-support__button floating-support__button--chat"
        type="button"
        aria-label={open ? "Thu gọn chat AMPM" : "Mở chat AMPM"}
        aria-expanded={open}
        aria-controls={`${id}-chat`}
        onClick={() => (open ? closeChat() : setOpen(true))}
      >
        {open ? (
          <FiX aria-hidden="true" />
        ) : (
          <FiMessageCircle aria-hidden="true" />
        )}
        {!open && (
          <span className="floating-support__tooltip">
            Trò chuyện cùng AMPM
          </span>
        )}
      </button>}
    </div>
  );
}
