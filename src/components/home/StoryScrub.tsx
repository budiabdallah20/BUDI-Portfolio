"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function StoryScrub({ children }: { children: ReactNode }) {
  const story = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = story.current;
    if (!node) return;
    const words = [...node.querySelectorAll("[data-story-word]")];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = -1;

    function update() {
      frame = 0;
      if (!node || reduced.matches) return;
      const bounds = node.getBoundingClientRect();
      const distance = bounds.height + innerHeight * .31;
      const amount = Math.min(words.length, Math.max(0, Math.floor((innerHeight * .9 - bounds.top) / distance * words.length)));
      if (previous === amount) return;
      node.dataset.scrub = "";
      words.forEach((word, index) => word.toggleAttribute("data-lit", index < amount));
      previous = amount;
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function motionChanged() {
      if (reduced.matches) {
        delete node?.dataset.scrub;
        previous = -1;
      } else queue();
    }

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    reduced.addEventListener("change", motionChanged);
    queue();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      reduced.removeEventListener("change", motionChanged);
      delete node.dataset.scrub;
      words.forEach(word => word.removeAttribute("data-lit"));
    };
  }, [children]);

  return <div ref={story} className="about-story-scrub">{children}</div>;
}

export function StoryWords({ line }: { line: string }) {
  return line.split("*").map((part, index) => {
    const words = part.split(/(\s+)/).map((word, at) => /\S/.test(word)
      ? <span key={at} data-story-word>{word}</span>
      : word);
    return index % 2 ? <strong key={index}>{words}</strong> : <span key={index}>{words}</span>;
  });
}
