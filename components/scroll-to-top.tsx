"use client";

import { useEffect, useState } from "react";
import { FiArrowUp } from "react-icons/fi";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 300);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll to top"
      className="fixed bottom-20 right-4 z-30 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-raised text-text shadow-lg transition-colors hover:border-primary hover:text-primary sm:bottom-6 sm:right-6"
    >
      <FiArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
