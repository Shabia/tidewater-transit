import type { ReactNode } from "react";
import { formatTime } from "@/lib/time";
import styles from "./phone-frame.module.css";

type PhoneFrameProps = { children: ReactNode; controls: ReactNode; clock: number };

/** A phone drawn around the app on a computer. On a real phone the app fills the space below the controls. */
export function PhoneFrame({ children, controls, clock }: PhoneFrameProps) {
  return (
    <div className={styles.page}>
      {controls}
      <div className={styles.phone}>
        <div className={styles.statusBar} aria-hidden>
          <span>{formatTime(clock)}</span>
          <span>5G</span>
        </div>
        {children}
      </div>
    </div>
  );
}
