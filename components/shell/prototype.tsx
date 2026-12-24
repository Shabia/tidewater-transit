"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { findSituation } from "@/data/disruptions";
import { phoneClock } from "@/lib/alerts";
import { currentScreen, initialState } from "@/lib/app-state";
import { clockFor, type PhoneView } from "@/lib/demo";
import { initialProposed, type ProposedAction } from "@/lib/proposed-state";
import { initialPrototype, makePrototypeReducer, type Prototype as PrototypeState, type Version } from "@/lib/prototype";
import { loadCurrent, loadProposed, loadVersion, saveApp, saveVersion } from "@/lib/saved-state";
import { NOW } from "@/lib/time";
import { hasScreen, lookUpScreen } from "@/screens";
import { AppShell } from "./app-shell";
import { Controls, versionNames } from "./controls";
import type { DemoActions } from "./demo-controls";
import { LockScreen } from "./lock-screen";
import { PhoneFrame } from "./phone-frame";
import { PhoneHome } from "./phone-home";
import type { StatusText } from "./status-message";

const reducer = makePrototypeReducer(hasScreen);

function loadPrototype(): PrototypeState {
  const version = loadVersion() ?? initialPrototype.version;
  const apps = { current: loadCurrent() ?? initialState, proposed: loadProposed() ?? initialProposed };
  // `?reset` in the address does the same as the Reset button.
  const url = new URL(window.location.href);
  if (url.searchParams.has("reset")) {
    url.searchParams.delete("reset");
    window.history.replaceState(null, "", url);
    apps[version] = initialPrototype.apps[version] as typeof apps.proposed;
  }
  const settled = { notice: null, move: initialState.move };
  return { version, apps: { current: { ...apps.current, ...settled }, proposed: { ...apps.proposed, ...settled } } };
}

/** Loads what was saved once the page is in the browser, then saves every change. */
function useSavedPrototype() {
  const [prototype, dispatch] = useReducer(reducer, initialPrototype);
  const { version, apps } = prototype;
  const loaded = useRef(false);

  useEffect(() => {
    if (!loaded.current) {
      loaded.current = true;
      dispatch({ type: "load", prototype: loadPrototype() });
      return;
    }
    saveVersion(version);
    saveApp("current", apps.current);
    saveApp("proposed", apps.proposed);
  }, [version, apps]);

  return [prototype, dispatch] as const;
}

const MESSAGE_MS = 4000;

/** Both versions of the app, one at a time, with the controls to switch and reset them. */
export function Prototype() {
  const [prototype, dispatch] = useSavedPrototype();
  const { version, apps } = prototype;
  const [message, setMessage] = useState<StatusText | null>(null);

  const nameScreen = ({ version, apps }: PrototypeState) =>
    lookUpScreen(version, currentScreen(apps[version]), apps[version]).pageTitle;

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), MESSAGE_MS);
    return () => window.clearTimeout(timer);
  }, [message]);

  const act = useCallback((action: ProposedAction) => dispatch({ type: "app", action }), [dispatch]);

  const switchTo = (to: Version) => {
    const action = { type: "switch", to } as const;
    dispatch(action);
    setMessage({ text: `Showing the ${versionNames[to].toLowerCase()}: ${nameScreen(reducer(prototype, action))}` });
  };

  const reset = () => {
    act({ type: "reset" });
    setMessage({ text: `${versionNames[version]} reset` });
  };

  const { demo } = apps.proposed;
  const say = (text: string) => setMessage({ text });
  const demoActions: DemoActions = {
    setSituation: (situation) => {
      act({ type: "setSituation", situation });
      say(`Showing: ${findSituation(situation).title}`);
    },
    changeEndTime: () => {
      act({ type: "changeEndTime" });
      say("The end time has changed");
    },
    endDisruption: () => {
      act({ type: "endDisruption" });
      say("The disruption has ended");
    },
    setView: (view) => act({ type: "setView", view }),
    setLockStyle: (style) => act({ type: "setLockStyle", style }),
  };

  const controls = (
    <Controls version={version} onSwitch={switchTo} onReset={reset} message={message} demo={demo} demoActions={demoActions} />
  );
  const { proposed } = apps;
  const view = version === "proposed" ? demo.view : "app";
  const clocks: Record<PhoneView, number | null> = {
    app: version === "proposed" ? clockFor(demo) : NOW,
    lockScreen: null,
    homeScreen: phoneClock(proposed),
  };
  const titles: Record<PhoneView, string> = { app: nameScreen(prototype), lockScreen: "Lock screen", homeScreen: "Phone home screen" };

  return (
    <PhoneFrame controls={controls} clock={clocks[view]}>
      {/* React moves this to the head. The layout sets no title, because Next would write it over this one. */}
      <title>{`${titles[view]}, ${versionNames[version]}, Tidewater Transit`}</title>
      {view === "lockScreen" && <LockScreen state={proposed} onOpen={(tripId) => act({ type: "openAlert", tripId })} />}
      {view === "homeScreen" && <PhoneHome state={proposed} onOpen={() => act({ type: "openApp" })} />}
      {/* The key starts the other version afresh, at the top of the screen. */}
      {view === "app" && (
        <AppShell key={version} version={version} state={apps[version]} dispatch={act} say={version === "proposed" ? proposed.say : null} />
      )}
    </PhoneFrame>
  );
}
