import { useEffect, useLayoutEffect, useRef, type Dispatch } from "react";
import { NoticeBar } from "@/components/ui/notice-bar";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TabBar } from "@/components/ui/tab-bar";
import { currentScreen, currentStack, type AppState, type TabId } from "@/lib/app-state";
import type { ProposedAction } from "@/lib/proposed-state";
import type { Version } from "@/lib/prototype";
import { lookUpScreen } from "@/screens";
import { StatusMessage, type StatusText } from "./status-message";
import styles from "./app-shell.module.css";

const tabs = [
  { id: "home", title: "Home", icon: "home" },
  { id: "plan", title: "Plan", icon: "plan" },
  { id: "tickets", title: "Tickets", icon: "tickets" },
  { id: "account", title: "Account", icon: "account" },
] as const satisfies readonly { id: TabId; title: string; icon: string }[];

const NOTICE_MS = 6000;

/** Clears a confirmation after a while, unless it's one that stays. */
function useNoticeTimer({ notice }: AppState, dispatch: Dispatch<ProposedAction>) {
  useEffect(() => {
    if (!notice || notice.stays) return;
    const timer = window.setTimeout(() => dispatch({ type: "closeNotice" }), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [notice, dispatch]);
}

/** After each move, focuses the new title and scrolls to the top or to where the person left off. */
function useMoves(state: AppState, dispatch: Dispatch<ProposedAction>) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  // On short screens this scrolls instead of `main`, taking the header with it. Only one of them can scroll at a time.
  const contentRef = useRef<HTMLDivElement>(null);
  const positions = useRef(new Map<string, number>());
  const place = `${state.tab}/${currentStack(state).length}`;

  useLayoutEffect(() => {
    if (state.move.count === 0) return;
    if (state.move.to !== "stay") {
      const top = state.move.to === "remembered" ? (positions.current.get(place) ?? 0) : 0;
      for (const ref of [mainRef, contentRef]) if (ref.current) ref.current.scrollTop = top;
    }
    titleRef.current?.focus({ preventScroll: true });
  }, [state.move, place]);

  // Deleting, undoing and activating remove the button that was just used. Without this, focus would be lost.
  const { notice } = state;
  const lastNotice = useRef(notice);
  useEffect(() => {
    if (lastNotice.current === notice) return;
    lastNotice.current = notice;
    if (document.activeElement === document.body) titleRef.current?.focus({ preventScroll: true });
  }, [notice]);

  // Saved on the way out, because scroll events can arrive after the screen has changed.
  const act = (action: ProposedAction) => {
    positions.current.set(place, Math.max(mainRef.current?.scrollTop ?? 0, contentRef.current?.scrollTop ?? 0));
    dispatch(action);
  };
  return { titleRef, mainRef, contentRef, act };
}

type AppShellProps = {
  version: Version;
  state: AppState;
  dispatch: Dispatch<ProposedAction>;
  /** Something to read out without moving focus. */
  say?: StatusText | null;
};

/** One version of the app: its header, the open screen, confirmations and tabs. */
export function AppShell({ version, state, dispatch, say = null }: AppShellProps) {
  const { titleRef, mainRef, contentRef, act } = useMoves(state, dispatch);
  useNoticeTimer(state, dispatch);

  const screen = currentScreen(state);
  const { title, Body, Bar, Top, readOnly, greeting } = lookUpScreen(version, screen, state);
  const { notice } = state;
  const canGoBack = currentStack(state).length > 1;

  return (
    <>
      <div ref={contentRef} className={Bar ? `${styles.content} ${styles.withBar}` : styles.content}>
        <ScreenHeader title={title} titleRef={titleRef} greeting={greeting} onBack={canGoBack ? () => act({ type: "back" }) : undefined} />
        <main ref={mainRef} className={styles.screen} tabIndex={readOnly ? 0 : undefined}>
          {Top && <Top state={state} dispatch={act} />}
          <Body screen={screen} state={state} dispatch={act} />
        </main>
        {Bar && <Bar screen={screen} state={state} dispatch={act} />}
      </div>
      <StatusMessage message={notice} className={styles.visuallyHidden} />
      <StatusMessage message={say} className={styles.visuallyHidden} />
      {notice && (
        <NoticeBar
          text={notice.text}
          onUndo={notice.undo && (() => act({ type: "undoRemove" }))}
          onClose={() => act({ type: "closeNotice" })}
        />
      )}
      <TabBar label="App tabs" tabs={tabs} selected={state.tab} onSelect={(tab) => act({ type: "selectTab", tab })} />
    </>
  );
}
