"use client";

import { useMemo, useSyncExternalStore } from "react";
import { createSeedState, SEED_VERSION } from "./seed";
import type { StudioState, User } from "./types";

/**
 * MOCK BACKEND.
 * A tiny client store persisted to localStorage so every click behaves as if a
 * server saved it. Nothing here is secure or shared between browsers.
 *
 * BACKEND: delete this file once each feature's `lib/actions.ts` calls server
 * actions. Reads become server-component queries; `mutate` becomes a SQL
 * transaction followed by `revalidatePath`.
 */

const STORAGE_KEY = "studio:mock-state";
const listeners = new Set<() => void>();
let state: StudioState | null = null;

function load(): StudioState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StudioState;
      if (parsed.version === SEED_VERSION) return parsed;
    }
  } catch {
    // Unreadable or blocked storage: fall through to a fresh seed.
  }
  return createSeedState();
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: state still works for this tab.
  }
}

export function getState(): StudioState {
  state ??= load();
  return state;
}

export function mutate(recipe: (draft: StudioState) => void) {
  const draft = structuredClone(getState());
  recipe(draft);
  state = draft;
  persist();
  listeners.forEach((listener) => listener());
}

export function resetDemoData() {
  const sessionUserId = getState().sessionUserId;
  mutate((draft) => Object.assign(draft, createSeedState(), { sessionUserId }));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    state = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const noopSubscribe = () => () => {};

/** False during SSR and the first hydration pass. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/** Only call below <StudioGate>, which guarantees we are on the client. */
export function useStudio(): StudioState {
  return useSyncExternalStore(subscribe, getState, getState);
}

export function useSessionUser(): User | null {
  const { users, sessionUserId } = useStudio();
  return users.find((u) => u.id === sessionUserId) ?? null;
}

/** For pages rendered inside the app shell, where a signed-in user is guaranteed. */
export function useCurrentUser(): User {
  const user = useSessionUser();
  if (!user) throw new Error("useCurrentUser used outside the signed-in shell");
  return user;
}

export function useUserMap(): Map<string, User> {
  const { users } = useStudio();
  return useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);
}
