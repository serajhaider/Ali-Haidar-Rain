import { useEffect, useState } from 'react';

type NetworkInformation = { saveData?: boolean };

function canRenderHero3d(): boolean {
  if (typeof window === 'undefined') return false;
  const narrow = window.matchMedia('(max-width: 767px)').matches;
  const cores = navigator.hardwareConcurrency ?? 8;
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  const saveData = connection?.saveData === true;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const lowMemory = typeof memory === 'number' && memory > 0 && memory <= 2;
  return !narrow && cores > 2 && !saveData && !lowMemory;
}

/** Desktop-capable devices only. Phones and low-power hints stay on the static fallback. */
export function useCanRenderHero3d(): boolean {
  const [allowed, setAllowed] = useState(canRenderHero3d);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const sync = () => setAllowed(canRenderHero3d());
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  return allowed;
}
