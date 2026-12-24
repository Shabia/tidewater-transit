"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { currentScreen, initialState, type Action } from "@/lib/app-state";
import { initialPrototype, makePrototypeReducer, versions, type Prototype as PrototypeState, type Version } from "@/lib/prototype";
import { loadApp, loadVersion, saveApp, saveVersion } from "@/lib/saved-state";
import { hasScreen, lookUpScreen } from "@/screens";
import { AppShell } from "./app-shell";
import { Controls, versionNames } from "./controls";
import { PhoneFrame } from "./phone-frame";
import type { StatusText } from "./status-message";

const reducer = makePrototypeReducer(hasScreen);

function loadPrototype(): PrototypeState {
  const version = loadVersion() ?? initialPrototype.version;
  const apps = { current: loadApp("current") ?? initialState, proposed: loadApp("proposed") ?? initialState };
  // `?reset` in the address does the same as the Reset button.
  const url = new URL(window.location.href);
  if (url.searchParams.has("reset")) {
    url.searchParams.delete("reset");
    window.history.replaceState(null, "", url);
    apps[version] = initialState;
  }
  for (const each of versions) apps[each] = { ...apps[each], notice: null, move: initialState.move };
  return { version, apps };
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

  const act = useCallback((action: Action) => dispatch({ type: "app", action }), [dispatch]);

  const switchTo = (to: Version) => {
    const action = { type: "switch", to } as const;
    dispatch(action);
    setMessage({ text: `Showing the ${versionNames[to].toLowerCase()}: ${nameScreen(reducer(prototype, action))}` });
  };

  const reset = () => {
    act({ type: "reset" });
    setMessage({ text: `${versionNames[version]} reset` });
  };

  return (
    <PhoneFrame controls={<Controls version={version} onSwitch={switchTo} onReset={reset} message={message} />}>
      {/* React moves this to the head. The layout sets no title, because Next would write it over this one. */}
      <title>{`${nameScreen(prototype)}, ${versionNames[version]}, Tidewater Transit`}</title>
      {/* The key starts the other version afresh, at the top of the screen. */}
      <AppShell key={version} version={version} state={apps[version]} dispatch={act} />
    </PhoneFrame>
  );
}
