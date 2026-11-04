import { useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes } from "react";

export default function ExpandableText({ text, collapsedLines, className, textProps }: {
  text: string;
  collapsedLines: number;
  className: string;
  textProps?: HTMLAttributes<HTMLParagraphElement>;
}) {
  const id = useId();
  const contentRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const element = contentRef.current;
    if (!element) return;
    const measure = () => {
      const lineHeight = Number.parseFloat(getComputedStyle(element).lineHeight);
      setOverflowing(element.scrollHeight > lineHeight * collapsedLines + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text, collapsedLines]);

  if (!text.trim()) return null;

  return <div className="expandable-text" style={{ "--collapsed-lines": collapsedLines } as CSSProperties}>
    <p {...textProps} ref={contentRef} id={id} className={className + " expandable-text__content" + (expanded ? "" : " is-collapsed")}>
      {text}
    </p>
    {overflowing && <button type="button" className="expandable-text__toggle" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(value => !value)}>
      {expanded ? "Thu gọn" : "Xem thêm…"}
    </button>}
  </div>;
}
