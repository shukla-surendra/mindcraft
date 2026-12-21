import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { emptyState, State } from './engine';

const KEY = 'mindcraft.v1';

type Ctx = { state: State; ready: boolean; update: (fn: (s: State) => State) => void; reset: () => void };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(emptyState);
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(state);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => { if (raw) { const s = { ...emptyState(), ...JSON.parse(raw) }; latest.current = s; setState(s); } })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // Coalesce bursts of edits (typing) into one write.
  const persist = useCallback((s: State) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {}); }, 400);
  }, []);

  const update = useCallback((fn: (s: State) => State) => {
    const next = fn(latest.current);
    if (next === latest.current) return;
    latest.current = next;
    setState(next);
    persist(next);
  }, [persist]);

  const reset = useCallback(() => { const s = emptyState(); latest.current = s; setState(s); AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {}); }, []);

  return <StoreCtx.Provider value={{ state, ready, update, reset }}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore outside StoreProvider');
  return c;
}
