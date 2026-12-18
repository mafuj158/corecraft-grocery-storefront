"use client";

import { useSyncExternalStore } from "react";
import { FiWifiOff } from "react-icons/fi";

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot() {
  return navigator.onLine;
}

function getServerOnlineSnapshot() {
  return true;
}

export function OfflineBanner() {
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    getServerOnlineSnapshot
  );

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-highlight/30 bg-highlight/15 px-4 py-2 text-xs text-highlight"
    >
      <div className="container mx-auto flex items-center justify-center gap-2 text-center font-medium">
        <FiWifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          You appear offline — cached products and your saved cart remain available.
        </span>
      </div>
    </div>
  );
}
