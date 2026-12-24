import { useEffect, useRef } from "react";

export type StatusText = { text: string };

type StatusMessageProps = { message: StatusText | null; className?: string };

/**
 * Text that screen readers read out when it appears. Each new `message` object is read,
 * even if its words are the same as the last one: the text is cleared, then put back.
 */
export function StatusMessage({ message, className }: StatusMessageProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.textContent = "";
    if (!message) return;
    const timer = window.setTimeout(() => {
      element.textContent = message.text;
    }, 100);
    return () => window.clearTimeout(timer);
  }, [message]);
  return <p ref={ref} role="status" className={className} />;
}
