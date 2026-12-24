import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { formatTime, NOW } from "@/lib/time";
import styles from "./phone-frame.module.css";
import { StatusMessage, type StatusText } from "./status-message";

type PhoneFrameProps = { children: ReactNode; onReset: () => void; message: StatusText | null };

/** A phone drawn around the app on a computer. On a real phone the app fills the screen. */
export function PhoneFrame({ children, onReset, message }: PhoneFrameProps) {
  return (
    <div className={styles.page}>
      <div className={styles.phone}>
        <div className={styles.statusBar} aria-hidden>
          <span>{formatTime(NOW)}</span>
          <span>5G</span>
        </div>
        {children}
      </div>
      <div className={styles.controls}>
        <Button kind="text" onClick={onReset}>
          Reset the prototype
        </Button>
        <StatusMessage message={message} className={styles.message} />
      </div>
    </div>
  );
}
