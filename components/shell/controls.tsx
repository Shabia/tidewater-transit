import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import type { Demo } from "@/lib/proposed-state";
import type { Version } from "@/lib/prototype";
import styles from "./controls.module.css";
import { DemoControls, type DemoActions } from "./demo-controls";
import { StatusMessage, type StatusText } from "./status-message";

export const versionNames: Record<Version, string> = { current: "Current version", proposed: "Proposed update" };

const options = [
  { id: "proposed", title: versionNames.proposed },
  { id: "current", title: versionNames.current },
] as const;

type ControlsProps = {
  version: Version;
  onSwitch: (to: Version) => void;
  onReset: () => void;
  message: StatusText | null;
  demo: Demo;
  demoActions: DemoActions;
};

/** For whoever is looking at the prototype, so it's outside the app. */
export function Controls({ version, onSwitch, onReset, message, demo, demoActions }: ControlsProps) {
  // Only matters on a phone. Beside the phone frame there's room to show everything.
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const hasDemo = version === "proposed";
  return (
    <section aria-label="Prototype controls" className={styles.controls}>
      <div className={styles.row}>
        <Toggle label="Version" options={options} selected={version} onSelect={onSwitch} />
        {hasDemo ? (
          <div className={styles.narrowOnly}>
            <Button kind="text" small expands={{ id: panelId, open }} onClick={() => setOpen(!open)}>
              Demo
            </Button>
          </div>
        ) : (
          <div className={styles.reset}>
            <Button kind="text" small onClick={onReset}>
              Reset<span className={styles.wideOnly}>&nbsp;the prototype</span>
            </Button>
          </div>
        )}
      </div>
      {hasDemo && (
        <div id={panelId} className={open ? styles.panelOpen : styles.panel}>
          <div className={styles.reset}>
            <Button kind="text" small onClick={onReset}>
              Reset the prototype
            </Button>
          </div>
          <DemoControls demo={demo} actions={demoActions} />
        </div>
      )}
      <StatusMessage message={message} className={styles.message} />
    </section>
  );
}
