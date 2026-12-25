"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getYear = () => String(new Date().getFullYear());
const getServerYear = () => "";

/**
 * Current year without a post-mount setState: the server snapshot is
 * empty (matches prerendered HTML) and the client snapshot is the
 * real year, so hydration stays clean and the year is never stale.
 */
export function CopyrightYear() {
  const year = useSyncExternalStore(subscribe, getYear, getServerYear);
  return <>{year}</>;
}
