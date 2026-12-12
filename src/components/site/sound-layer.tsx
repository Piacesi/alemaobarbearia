import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";

import { playSound, setSoundsOn, unlockSounds, type Sound } from "@/lib/sounds";

const STORAGE_KEY = "salao-sons";
const SOUNDS: readonly string[] = ["tap", "hover", "snip", "open", "success"];

/**
 * Gives every button and link of the page a click sound, plays the sound named by data-sound in
 * its place, and a soft tick when the mouse enters a data-sound-hover element. Shows the mute button.
 */
export function SoundLayer() {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(window.localStorage.getItem(STORAGE_KEY) === "off");
  }, []);

  useEffect(() => {
    setSoundsOn(!muted);
    if (muted) return;

    const onPress = (event: PointerEvent) => {
      unlockSounds();
      if (!(event.target instanceof Element)) return;
      const named = event.target.closest<HTMLElement>("[data-sound]")?.dataset["sound"];
      if (named === "none") return;
      if (named && SOUNDS.includes(named)) return playSound(named as Sound);
      if (event.target.closest("a, button, [role='button'], [role='tab']")) playSound("tap");
    };
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
      const item = event.target.closest("[data-sound-hover]");
      if (!item || (event.relatedTarget instanceof Node && item.contains(event.relatedTarget))) return;
      playSound("hover");
    };

    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("pointerover", onEnter, true);
    return () => {
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("pointerover", onEnter, true);
      setSoundsOn(false);
    };
  }, [muted]);

  const Icon = muted ? VolumeX : Volume2;
  return (
    <button
      type="button"
      data-sound="none"
      aria-pressed={!muted}
      aria-label={muted ? "Ligar os sons do site" : "Desligar os sons do site"}
      title={muted ? "Ligar os sons" : "Desligar os sons"}
      onClick={() => {
        const next = !muted;
        window.localStorage.setItem(STORAGE_KEY, next ? "off" : "on");
        setMuted(next);
        if (!next) {
          setSoundsOn(true);
          unlockSounds();
          playSound("tap");
        }
      }}
      className="fixed bottom-4 left-4 z-40 inline-flex size-11 items-center justify-center rounded-full border border-foreground/20 bg-background text-foreground shadow-lg transition-colors hover:bg-foreground hover:text-background"
    >
      <Icon aria-hidden className="size-5" />
    </button>
  );
}
