import { useCallback, useEffect, useRef, useState } from "react";
import { PROFILE_KEY, advanceProfile, createProfile, parseProfile, type AchievementId, type JourneyEvent } from "../data/journey";

function readInitial() {
  try { return parseProfile(localStorage.getItem(PROFILE_KEY)); }
  catch { return createProfile(Date.now()); }
}

export function useDragonProfile(active: boolean) {
  const [profile, setProfile] = useState(readInitial);
  const current = useRef(profile);
  const unsaved = useRef(false);
  const [notifications, setNotifications] = useState<AchievementId[]>([]);
  const [storageIssue, setStorageIssue] = useState(false);

  const dispatch = useCallback((event: JourneyEvent) => {
    let previous = current.current;
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (raw && !unsaved.current) previous = parseProfile(raw);
    } catch { /* In-memory progress still works when storage is blocked. */ }
    const result = advanceProfile(previous, event, Date.now());
    if (result.profile === previous) return;
    current.current = result.profile;
    setProfile(result.profile);
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(result.profile));
      unsaved.current = false;
      setStorageIssue(false);
    } catch { unsaved.current = true; setStorageIssue(true); }
    if (result.unlocked.length) setNotifications(q => [...new Set([...q, ...result.unlocked])]);
  }, []);

  useEffect(() => {
    if (!active) return;
    const visit = () => {
      dispatch({ type: document.visibilityState === "visible" ? "visit" : "heartbeat" });
    };
    visit();
    const heartbeat = window.setInterval(() => {
      if (document.visibilityState === "visible") dispatch({ type: "heartbeat" });
    }, 60000);
    document.addEventListener("visibilitychange", visit);
    const onPageHide = () => dispatch({ type: "heartbeat" });
    window.addEventListener("pagehide", onPageHide);
    return () => {
      clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", visit);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [active, dispatch]);

  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key !== PROFILE_KEY || unsaved.current) return;
      const next = parseProfile(e.newValue);
      current.current = next;
      setProfile(next);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const dismiss = useCallback(() => setNotifications(q => q.slice(1)), []);
  useEffect(() => {
    if (!notifications.length) return;
    const timer = window.setTimeout(dismiss, 6500);
    return () => clearTimeout(timer);
  }, [notifications, dismiss]);

  return { profile, dispatch, notification: notifications[0], dismiss, storageIssue };
}