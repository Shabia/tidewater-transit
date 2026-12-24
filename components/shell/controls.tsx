import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import type { Version } from "@/lib/prototype";
import styles from "./controls.module.css";
import { StatusMessage, type StatusText } from "./status-message";

export const versionNames: Record<Version, string> = { current: "Current version", proposed: "Proposed update" };

const options = [
  { id: "current", title: versionNames.current },
  { id: "proposed", title: versionNames.proposed },
] as const;

type ControlsProps = {
  version: Version;
  onSwitch: (to: Version) => void;
  onReset: () => void;
  message: StatusText | null;
};

/** For whoever is looking at the prototype, so it's outside the app. */
export function Controls({ version, onSwitch, onReset, message }: ControlsProps) {
  return (
    <section aria-label="Prototype controls" className={styles.controls}>
      <div className={styles.row}>
        <Toggle label="Version" options={options} selected={version} onSelect={onSwitch} className={styles.versions} />
        <Button kind="text" small onClick={onReset}>
          Reset<span className={styles.wideOnly}>&nbsp;the prototype</span>
        </Button>
      </div>
      <StatusMessage message={message} className={styles.message} />
    </section>
  );
}
