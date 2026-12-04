"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Palette } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";

const emptySubscribe = () => () => {};

/**
 * SDC Creative Hub — single-page application.
 *
 * The app renders only after the first client paint so that the persisted
 * localStorage state (via zustand/persist) is fully rehydrated before the
 * first render, avoiding any SSR hydration mismatch.
 */
export default function Home() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-navy text-white shadow-lg">
          <Palette className="size-7 animate-pulse" strokeWidth={1.6} />
        </div>
        <div className="space-y-1 text-center">
          <p className="text-sm font-bold tracking-tight text-navy">SDC Creative Hub</p>
          <p className="text-xs text-slate-400">Loading your design workspace…</p>
        </div>
      </div>
    );
  }

  return <AppShell />;
}
