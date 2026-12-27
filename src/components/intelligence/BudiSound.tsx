"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

type Cue = "intro" | "work";
const sources: Record<Cue, string> = { intro: "/api/budi-sound", work: "/api/budi-sound?section=work" };
const targetVolume = .32;

export function BudiSound() {
  const { lang } = useLanguage();
  const control = useRef<() => void>(() => {});
  const [enabled, setEnabled] = useState(false);
  const [preferred, setPreferred] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [cue, setCue] = useState<Cue>("intro");
  const fr = lang === "fr";

  useEffect(() => {
    try { setPreferred(localStorage.getItem("budi-sound") === "on"); } catch {}
    let player: HTMLAudioElement | null = null;
    let allowed = false;
    let active: Cue | undefined;
    let desired: Cue = "intro";
    let fadeFrame = 0;
    let scrollFrame = 0;
    let generation = 0;
    const positions: Record<Cue, number> = { intro: 0, work: 0 };

    function remember(value: boolean) {
      setPreferred(value);
      try { localStorage.setItem("budi-sound", value ? "on" : "off"); } catch {}
    }

    function fade(track: HTMLAudioElement, volume: number, duration: number, done?: () => void) {
      cancelAnimationFrame(fadeFrame);
      const initial = track.volume;
      const start = performance.now();
      function tick(now: number) {
        // The frame timestamp may predate start when a fade starts mid-frame.
        const progress = Math.max(0, Math.min(1, (now - start) / duration));
        track.volume = progress === 1 ? volume : initial + (volume - initial) * progress;
        if (progress < 1) fadeFrame = requestAnimationFrame(tick);
        else done?.();
      }
      fadeFrame = requestAnimationFrame(tick);
    }

    function stop() {
      generation++;
      cancelAnimationFrame(fadeFrame);
      if (!player) return;
      player.volume = 0;
      player.pause();
      if (active && !player.ended) positions[active] = player.currentTime;
    }

    async function play(section: Cue) {
      if (!allowed || document.hidden) return;
      const request = ++generation;
      const track = player ?? new Audio();
      cancelAnimationFrame(fadeFrame);
      if (!player) {
        track.loop = true;
        track.onplaying = () => setPlaying(true);
        track.onpause = track.onwaiting = () => setPlaying(false);
      }
      player = track;
      if (active !== section || track.ended || track.error) {
        if (active && !track.ended) positions[active] = track.currentTime;
        track.pause();
        track.src = sources[section];
        active = section;
        if (positions[section] > 0) track.currentTime = positions[section];
      }
      track.volume = 0;
      setCue(section);
      try {
        await track.play();
        if (request !== generation || !allowed || track.paused) return;
        setUnavailable(false);
        fade(track, targetVolume, 500);
      } catch {
        if (request !== generation || !allowed) return;
        allowed = false;
        stop();
        setPlaying(false);
        setEnabled(false);
        setUnavailable(true);
      }
    }

    function zone(previous: Cue): Cue {
      const services = document.getElementById("services");
      if (!services) return "intro";
      const boundary = innerHeight * .43;
      const threshold = boundary + (previous === "work" ? 34 : -34);
      return services.getBoundingClientRect().bottom <= threshold ? "work" : "intro";
    }

    function measure() {
      scrollFrame = 0;
      const next = zone(desired);
      if (next === desired) return;
      desired = next;
      if (!allowed || !player || document.hidden) return;
      if (player.paused) void play(desired);
      else {
        generation++;
        fade(player, 0, 240, () => void play(desired));
      }
    }

    function schedule() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(measure);
    }

    function onVisibility() {
      if (!allowed) return;
      if (document.hidden) {
        stop();
        setPlaying(false);
        return;
      }
      desired = zone(desired);
      void play(desired);
    }

    control.current = () => {
      if (allowed) {
        allowed = false;
        stop();
        setPlaying(false);
        setEnabled(false);
        remember(false);
        return;
      }
      desired = zone(desired);
      allowed = true;
      setEnabled(true);
      remember(true);
      void play(desired);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(scrollFrame);
      allowed = false;
      if (player) player.onplaying = player.onpause = player.onwaiting = null;
      stop();
    };
  }, []);

  const label = enabled ? (fr ? "Couper le son" : "Mute sound") : preferred ? (fr ? "Reprendre le son" : "Resume sound") : (fr ? "Activer le son" : "Play sound");
  return <>
    <button className="ask-sound" type="button" aria-label={label} aria-pressed={enabled} data-sound-cue={enabled ? cue : undefined} data-playing={enabled && playing}
      title={label} onClick={() => control.current()}>
      {enabled ? <Volume2 size={19} /> : <VolumeX size={19} />}
      {enabled && playing && <span className="sound-meter" aria-hidden="true"><i /><i /><i /></span>}
    </button>
    {unavailable && <span className="sr-only" role="status">{fr ? "Son indisponible" : "Sound is unavailable"}</span>}
  </>;
}
