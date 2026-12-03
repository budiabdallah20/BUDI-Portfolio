import gsap from "gsap";

// Register inside a reduced-motion-aware GSAP context. Only one pointer
// sample per region reaches the animation, even on high polling-rate mice.
export function observeFinePointer(
  region: HTMLElement,
  update: (event: PointerEvent) => void,
  reset: () => void,
) {
  const fine = matchMedia("(pointer: fine) and (hover: hover)");
  let sample: PointerEvent | undefined;
  let frame = 0;
  const move = (event: PointerEvent) => {
    if (!fine.matches || event.pointerType !== "mouse") return;
    sample = event;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (sample) update(sample);
    });
  };
  const clear = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    sample = undefined;
    reset();
  };
  region.addEventListener("pointermove", move, { passive: true });
  region.addEventListener("pointerleave", clear);
  region.addEventListener("pointercancel", clear);
  fine.addEventListener("change", clear);
  return () => {
    cancelAnimationFrame(frame);
    region.removeEventListener("pointermove", move);
    region.removeEventListener("pointerleave", clear);
    region.removeEventListener("pointercancel", clear);
    fine.removeEventListener("change", clear);
  };
}

/** Move only a pre-rendered light layer, within a bounded range. */
export function spotlightSurface(layer: HTMLElement, maxX: number, maxY: number) {
  const x = gsap.quickTo(layer, "x", { duration: .75 });
  const y = gsap.quickTo(layer, "y", { duration: .75 });
  return (horizontal: number, vertical: number) => {
    x(gsap.utils.clamp(-1, 1, horizontal) * maxX);
    y(gsap.utils.clamp(-1, 1, vertical) * maxY);
  };
}

/** Animate the control's inner content and leave its hit target in place. */
export function magneticElements(region: HTMLElement, linkSelector: string, bodySelector: string) {
  const elements = new Map([...region.querySelectorAll<HTMLAnchorElement>(linkSelector)].flatMap(link => {
    const body = link.querySelector(bodySelector);
    if (!body) return [];
    const spring = { duration: .42, ease: "back.out(1.22)" };
    return [[link, { x: gsap.quickTo(body, "x", spring), y: gsap.quickTo(body, "y", spring) }] as const];
  }));
  let active: ReturnType<typeof elements.get>;
  const reset = () => {
    active?.x(0);
    active?.y(0);
    active = undefined;
  };
  const onFocus = (event: FocusEvent) => {
    if (event.target instanceof Element && event.target.matches(":focus-visible")) reset();
  };
  region.addEventListener("focusin", onFocus);
  const disconnect = observeFinePointer(region, event => {
    const link = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLAnchorElement>(linkSelector);
    const motion = link && !link.matches(":focus-visible") ? elements.get(link) : undefined;
    if (motion !== active) reset();
    if (!link || !motion) return;
    active = motion;
    const box = link.getBoundingClientRect();
    active.x(gsap.utils.clamp(-4, 4, (event.clientX - box.left - box.width / 2) * .09));
    active.y(gsap.utils.clamp(-3, 3, (event.clientY - box.top - box.height / 2) * .12));
  }, reset);
  return () => {
    disconnect();
    region.removeEventListener("focusin", onFocus);
  };
}
