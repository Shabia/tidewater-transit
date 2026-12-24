import { badgeCount } from "@/lib/alerts";
import type { ProposedState } from "@/lib/proposed-state";
import * as words from "@/lib/words";
import { tokens } from "@/theme/tokens";
import { AppIcon } from "./app-icon";
import styles from "./phone-home.module.css";

const { otherApps } = tokens.phone;
const before = ["Calendar", "Photos", "Maps", "Music", "Notes"] as const;
const after = ["Weather", "Mail"] as const;

/** Only there to look like a phone. They can't be pressed. */
const OtherApp = ({ name }: { name: keyof typeof otherApps }) => (
  <li className={styles.app}>
    <span className={styles.icon} style={{ background: otherApps[name] }} />
    {name}
  </li>
);

/** The phone's home screen, with a number on the app's icon when their trips are disrupted. */
export function PhoneHome({ state, onOpen }: { state: ProposedState; onOpen: () => void }) {
  const count = badgeCount(state);
  return (
    <main className={styles.screen}>
      <h1 className={styles.visuallyHidden}>Phone home screen</h1>
      <ul className={styles.apps}>
        {before.map((name) => (
          <OtherApp key={name} name={name} />
        ))}
        <li>
          <button type="button" className={`${styles.app} ${styles.ours}`} onClick={onOpen}>
            <AppIcon className={styles.icon} />
            Tidewater
            {count > 0 && (
              <span role="img" aria-label={words.newAlerts(count)} className={styles.badge}>
                {count}
              </span>
            )}
          </button>
        </li>
        {after.map((name) => (
          <OtherApp key={name} name={name} />
        ))}
      </ul>
    </main>
  );
}
