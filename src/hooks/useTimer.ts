import { useCallback, useEffect, useRef, useState } from 'react';

export function useTimer(initialSeconds: number) {
  const [durationMs, setDurationMs] = useState(initialSeconds * 1000);
  const [remainingMs, setRemainingMs] = useState(initialSeconds * 1000);
  const [isRunning, setIsRunning] = useState(false);

  // Momento exacto (en ms) en el que el contador llegará a 0.
  // Es un ref porque cambiarlo no debe redibujar la pantalla.
  const endTimeRef = useRef<number>(0);

  // Mientras está en marcha, recalcula el tiempo restante 10 veces por segundo
  useEffect(() => {
    if (!isRunning) return;

    const id = setInterval(() => {
      const left = Math.max(0, endTimeRef.current - Date.now());
      setRemainingMs(left);
      if (left === 0) setIsRunning(false);
    }, 100);

    return () => clearInterval(id); // limpieza al pausar o desmontar
  }, [isRunning]);

  const start = useCallback(() => {
    if (remainingMs <= 0) return;
    endTimeRef.current = Date.now() + remainingMs;
    setIsRunning(true);
  }, [remainingMs]);

  const pause = useCallback(() => {
    setRemainingMs(Math.max(0, endTimeRef.current - Date.now()));
    setIsRunning(false);
  }, []);

  const toggle = useCallback(() => {
    if (isRunning) pause();
    else start();
  }, [isRunning, pause, start]);

  const reset = useCallback(() => {
    setIsRunning(false);
    setRemainingMs(durationMs);
  }, [durationMs]);

  // Cambiar el tiempo base (el botón de ajustes)
  const setDuration = useCallback((seconds: number) => {
    setIsRunning(false);
    setDurationMs(seconds * 1000);
    setRemainingMs(seconds * 1000);
  }, []);

  // Extender el tiempo (sirve para el botón de extender de Mod y Unmod)
  const extend = useCallback((seconds: number) => {
    const extra = seconds * 1000;
    setDurationMs((d) => d + extra);
    setRemainingMs((r) => r + extra);
    endTimeRef.current += extra; // si está corriendo, mueve también el final
  }, []);

  // Reinicia al tiempo completo y mantiene el contador en marcha
  const restart = useCallback(() => {
    endTimeRef.current = Date.now() + durationMs;
    setRemainingMs(durationMs);
    setIsRunning(true);
  }, [durationMs]);

  return { durationMs, remainingMs, isRunning, start, pause, toggle, restart, reset, setDuration, extend };
}


export type TimerApi = ReturnType<typeof useTimer>;

