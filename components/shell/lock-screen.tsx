import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { lockScreenAlerts, phoneClock, type LockScreenAlert } from "@/lib/alerts";
import type { LockStyle } from "@/lib/demo";
import type { ProposedState } from "@/lib/proposed-state";
import { formatTime } from "@/lib/time";
import * as words from "@/lib/words";
import { AppIcon } from "./app-icon";
import styles from "./lock-screen.module.css";

const APP = "Tidewater Transit";
/** The prototype's clock is fixed, so the date is too. */
const DATE = "Thursday 24 December";

type AlertProps = { alert: LockScreenAlert; clock: number };

const AlertIcon = ({ good }: { good: boolean }) => (
  <span role="img" aria-label={good ? "Good news" : "Alert"} className={good ? styles.good : styles.bad}>
    <Icon name={good ? "good" : "alert"} />
  </span>
);

const AlertWords = ({ alert }: Pick<AlertProps, "alert">) => (
  <span className={styles.words}>
    <span className={styles.title}>{alert.title}</span>
    {alert.lines.map((line) => (
      <span key={line}>{line}</span>
    ))}
  </span>
);

/** What's inside one alert: the app, how long ago, and the words. */
const AlertContent = ({ alert, clock }: AlertProps) => (
  <>
    <AppIcon className={styles.appIcon} />
    <span className={styles.body}>
      <span className={styles.from}>
        <span>{APP}</span>
        <span>{words.sentAgo(alert.sentAt, clock)}</span>
      </span>
      <span className={styles.main}>
        <AlertWords alert={alert} />
        <AlertIcon good={alert.good} />
      </span>
    </span>
  </>
);

type AlertsProps = { alerts: readonly LockScreenAlert[]; clock: number; onOpen: (tripId: string) => void };

const SeparateAlerts = ({ alerts, clock, onOpen }: AlertsProps) =>
  alerts.map((alert) => (
    <button key={alert.tripId} type="button" className={styles.alert} onClick={() => onOpen(alert.tripId)}>
      <AlertContent alert={alert} clock={clock} />
    </button>
  ));

/** An iPhone stacks alerts from one app, newest on top. Tapping the stack opens it. */
function IphoneStack({ alerts, clock, onOpen }: AlertsProps) {
  const [opened, setOpened] = useState(false);
  const stackRef = useRef<HTMLButtonElement>(null);
  const showLessRef = useRef<HTMLButtonElement>(null);
  const wasOpened = useRef(opened);

  // The button that was pressed goes, so focus moves to the one that replaces it.
  useEffect(() => {
    if (wasOpened.current === opened) return;
    wasOpened.current = opened;
    (opened ? showLessRef : stackRef).current?.focus();
  }, [opened]);

  if (!opened) {
    return (
      <button ref={stackRef} type="button" className={styles.stack} onClick={() => setOpened(true)}>
        <span className={styles.alert}>
          <AlertContent alert={alerts[0]} clock={clock} />
        </span>
        <span className={styles.behind} />
        <span className={styles.visuallyHidden}>Show both alerts</span>
      </button>
    );
  }
  return (
    <>
      <div className={styles.stackHeader}>
        <h2>{APP}</h2>
        <button ref={showLessRef} type="button" className={styles.showLess} onClick={() => setOpened(false)}>
          Show less
        </button>
      </div>
      <SeparateAlerts alerts={alerts} clock={clock} onOpen={onOpen} />
    </>
  );
}

/** Android puts them in one card. The arrow opens it, so each trip can be tapped. */
function AndroidCard({ alerts, onOpen }: AlertsProps) {
  const [opened, setOpened] = useState(false);
  const inOrder = alerts.toReversed();
  return (
    <div className={`${styles.alert} ${styles.android}`}>
      <AppIcon className={styles.appIcon} />
      <div className={styles.body}>
        <div className={styles.androidHeader}>
          <span className={styles.from}>
            <AlertIcon good={false} />
            <span>
              {APP}, {alerts.length} alerts
            </span>
          </span>
          <button type="button" className={styles.arrow} aria-label="Show both alerts" aria-expanded={opened} onClick={() => setOpened(!opened)}>
            <Icon name="expand" />
          </button>
        </div>
        {inOrder.map((alert) =>
          opened ? (
            <button key={alert.tripId} type="button" className={styles.trip} onClick={() => onOpen(alert.tripId)}>
              <AlertWords alert={alert} />
            </button>
          ) : (
            <AlertWords key={alert.tripId} alert={{ ...alert, lines: alert.lines.slice(0, 1) }} />
          ),
        )}
      </div>
    </div>
  );
}

const groups: Record<LockStyle, typeof IphoneStack> = { iphone: IphoneStack, android: AndroidCard };

type LockScreenProps = {
  state: ProposedState;
  onOpen: (tripId: string) => void;
  /** Shown as an example on a page that has its own title. */
  example?: boolean;
};

/** The phone's lock screen, at the time the newest alert arrived. */
export function LockScreen({ state, onOpen, example }: LockScreenProps) {
  const alerts = lockScreenAlerts(state);
  const clock = phoneClock(state);
  const Alerts = alerts.length > 1 ? groups[state.demo.lockStyle] : SeparateAlerts;
  const Screen = example ? "div" : "main";
  return (
    <Screen className={styles.screen}>
      {!example && <h1 className={styles.visuallyHidden}>Lock screen</h1>}
      <p className={styles.date}>{DATE}</p>
      <p className={styles.time}>{formatTime(clock)}</p>
      <div className={styles.alerts}>
        <Alerts key={state.demo.lockStyle} alerts={alerts} clock={clock} onOpen={onOpen} />
      </div>
    </Screen>
  );
}
