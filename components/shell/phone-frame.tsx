import type { ReactNode } from "react";
import { formatTime } from "@/lib/time";
import styles from "./phone-frame.module.css";

type PhoneFrameProps = { children: ReactNode; controls: ReactNode; clock: number | null };

/** A phone drawn around the app on a computer. The lock screen has its own clock, so it leaves out the bar at the top. On a real phone the app fills the space below the controls. */
export function PhoneFrame({ children, controls, clock }: PhoneFrameProps) {
  return (
    <div className={styles.page}>
      {controls}
      <div className={styles.phone}>
        {clock !== null && (
          <div className={styles.statusBar} aria-hidden>
            <span>{formatTime(clock)}</span>
            <span>5G</span>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
