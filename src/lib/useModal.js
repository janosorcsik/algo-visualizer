import { useEffect, useRef } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Modal dialog behavior: locks page scroll, moves focus inside, keeps Tab
// cycling within the dialog, closes on Escape, and hands focus back to
// whatever was focused before it opened.
export function useModal(open, ref, onClose) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const node = ref.current;
    const previous = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    // Respect autoFocus inside the dialog; otherwise focus its first control.
    if (node && !node.contains(document.activeElement)) {
      node.querySelector(FOCUSABLE)?.focus();
    }

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !node) return;
      const items = [...node.querySelectorAll(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!node.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      // Only restore focus if it is still ours to give back — another dialog
      // opening in the same moment (drawer → palette) keeps its own focus.
      const active = document.activeElement;
      if (!active || active === document.body || node?.contains(active)) {
        if (previous instanceof HTMLElement && previous.isConnected) {
          previous.focus();
        }
      }
    };
  }, [open, ref]);
}
