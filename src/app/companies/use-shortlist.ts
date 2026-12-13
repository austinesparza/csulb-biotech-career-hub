'use client';

import { useEffect, useState } from 'react';
import { readShortlist } from '@/lib/employerSearch';

const STORAGE_KEY = 'career-hub-employers-v1';

// Use exact public names because a directory entry can move between the feed and archive.
export function useShortlist() {
  const [saved, setSaved] = useState(new Set<string>());
  const [temporary, setTemporary] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function refresh() {
      try {
        setSaved(readShortlist(localStorage.getItem(STORAGE_KEY)));
      } catch {
        setTemporary(true);
      }
      setReady(true);
    }
    function onStorage(event: StorageEvent) {
      if (!event.key || event.key === STORAGE_KEY) refresh();
    }
    refresh();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  function toggle(name: string) {
    const next = new Set(saved);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setSaved(next);
    try {
      if (next.size) localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      else localStorage.removeItem(STORAGE_KEY);
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }

  return {saved, ready, temporary, toggle};
}
