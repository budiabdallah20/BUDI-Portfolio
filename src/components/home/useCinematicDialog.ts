"use client";

import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { lockBodyScroll } from "@/hooks/useBodyScrollLock";
import { getLenis } from "@/lib/smooth-scroll";

let cinematicLocks = 0;

export function useCinematicDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const release = useRef<(() => void) | null>(null);
  const fromBackdrop = useRef(false);

  useEffect(() => () => release.current?.(), []);

  function show(opener: HTMLElement) {
    const node = dialog.current;
    if (!node || node.open) return;
    trigger.current = opener;
    node.showModal();
    const unlock = lockBodyScroll();
    if (cinematicLocks++ === 0) getLenis()?.stop();
    release.current = () => {
      unlock();
      if (--cinematicLocks === 0) getLenis()?.start();
      release.current = null;
    };
    node.querySelector<HTMLElement>("[data-dialog-focus]")?.focus({ preventScroll: true });
  }

  function restore() {
    release.current?.();
    trigger.current?.focus({ preventScroll: true });
    trigger.current = null;
  }

  function close(options?: { restoreFocus: boolean }) {
    if (options?.restoreFocus === false) trigger.current = null;
    dialog.current?.close();
    release.current?.();
  }

  function backdropStart(event: PointerEvent<HTMLDialogElement>) {
    fromBackdrop.current = event.target === event.currentTarget;
  }

  function backdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (fromBackdrop.current && event.target === event.currentTarget) close();
    fromBackdrop.current = false;
  }

  return { dialog, show, close, restore, backdropStart, backdropClick };
}
