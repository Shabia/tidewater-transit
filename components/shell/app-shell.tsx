"use client";

import { useEffect, useLayoutEffect, useReducer, useRef, useState, type Dispatch } from "react";
import { NoticeBar } from "@/components/ui/notice-bar";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TabBar } from "@/components/ui/tab-bar";
import {
  currentScreen,
  currentStack,
  initialState,
  reducer,
  type Action,
  type AppState,
  type TabId,
} from "@/lib/app-state";
import { loadState, saveState } from "@/lib/saved-state";
import { lookUpScreen } from "@/screens";
import { PhoneFrame } from "./phone-frame";
import styles from "./app-shell.module.css";

const tabs = [
  { id: "home", title: "Home", icon: "home" },
  { id: "plan", title: "Plan", icon: "plan" },
  { id: "tickets", title: "Tickets", icon: "tickets" },
  { id: "account", title: "Account", icon: "account" },
] as const satisfies readonly { id: TabId; title: string; icon: string }[];

/** Loads the saved state once the page is in the browser, then saves every change. */
function useSavedState(): [AppState, Dispatch<Action>] {
  const [state, dispatch] = useReducer(reducer, initialState);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) {
      saveState(state);
      return;
    }
    loaded.current = true;
    // On a phone there's no room for the Reset button, so `?reset` does the same job.
    const url = new URL(window.location.href);
    if (url.searchParams.has("reset")) {
      url.searchParams.delete("reset");
      window.history.replaceState(null, "", url);
      saveState(initialState);
      return;
    }
    const saved = loadState();
    if (saved) dispatch({ type: "restore", state: saved });
  }, [state]);

  return [state, dispatch];
}

const NOTICE_MS = 6000;

/** Clears a confirmation after a while, unless it's one that stays. */
function useNoticeTimer({ notice }: AppState, dispatch: Dispatch<Action>) {
  useEffect(() => {
    if (!notice || notice.stays) return;
    const timer = window.setTimeout(() => dispatch({ type: "closeNotice" }), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [notice, dispatch]);
}

/** After each move, focuses the new title and scrolls to the top or to where the person left off. */
function useMoves(state: AppState, dispatch: Dispatch<Action>) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const scrollRef = useRef<HTMLElement>(null);
  const positions = useRef(new Map<string, number>());
  const place = `${state.tab}/${currentStack(state).length}`;

  useLayoutEffect(() => {
    if (state.move.count === 0) return;
    const top = state.move.to === "remembered" ? (positions.current.get(place) ?? 0) : 0;
    if (scrollRef.current) scrollRef.current.scrollTop = top;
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
  const act = (action: Action) => {
    positions.current.set(place, scrollRef.current?.scrollTop ?? 0);
    dispatch(action);
  };
  return { titleRef, scrollRef, act };
}

export function AppShell() {
  const [state, dispatch] = useSavedState();
  const { titleRef, scrollRef, act } = useMoves(state, dispatch);
  useNoticeTimer(state, dispatch);
  const [message, setMessage] = useState("");

  const screen = currentScreen(state);
  const { title, Body, readOnly, hero } = lookUpScreen(screen, state);
  const { notice } = state;
  const canGoBack = currentStack(state).length > 1;

  const reset = () => {
    act({ type: "reset" });
    setMessage("Prototype reset");
    window.setTimeout(() => setMessage(""), 4000);
  };

  return (
    <PhoneFrame onReset={reset} message={message}>
      <ScreenHeader title={title} titleRef={titleRef} hero={hero} onBack={canGoBack ? () => act({ type: "back" }) : undefined} />
      <main ref={scrollRef} className={styles.screen} tabIndex={readOnly ? 0 : undefined}>
        <Body screen={screen} state={state} dispatch={act} />
      </main>
      <p role="status" className={styles.visuallyHidden}>
        {notice?.text}
      </p>
      {notice && (
        <NoticeBar
          text={notice.text}
          onUndo={notice.undo && (() => act({ type: "undoRemove" }))}
          onClose={() => act({ type: "closeNotice" })}
        />
      )}
      <TabBar label="App tabs" tabs={tabs} selected={state.tab} onSelect={(tab) => act({ type: "selectTab", tab })} />
    </PhoneFrame>
  );
}
