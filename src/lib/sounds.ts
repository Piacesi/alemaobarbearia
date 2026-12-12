// The site's sound effects, drawn with the Web Audio API: no audio files to load.
export type Sound = "tap" | "hover" | "snip" | "open" | "success";

let context: AudioContext | null = null;
let on = false;

export function setSoundsOn(value: boolean) {
  on = value;
}

/** Browsers only let audio start from a click or a touch: call this from one. */
export function unlockSounds() {
  if (!on || typeof window === "undefined" || !("AudioContext" in window)) return;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
}

type Tone = { from: number; to?: number; at?: number; length: number; gain: number; type?: OscillatorType };

function tone(audio: AudioContext, { from, to, at = 0, length, gain, type = "sine" }: Tone) {
  const start = audio.currentTime + at;
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  if (to) oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(gain, start + 0.008);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + length + 0.02);
}

// A short metallic hiss: one blade of the scissors closing
function hiss(audio: AudioContext, at: number, length: number, gain: number) {
  const start = audio.currentTime + at;
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 4200;
  const volume = audio.createGain();
  volume.gain.setValueAtTime(gain, start);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter).connect(volume).connect(audio.destination);
  source.start(start);
}

export function playSound(sound: Sound) {
  const audio = context;
  if (!on || !audio) return;
  switch (sound) {
    case "hover":
      return tone(audio, { from: 1400, length: 0.04, gain: 0.015 });
    case "tap":
      return tone(audio, { from: 620, to: 380, length: 0.08, gain: 0.07, type: "triangle" });
    case "snip":
      hiss(audio, 0, 0.06, 0.16);
      hiss(audio, 0.11, 0.07, 0.2);
      return tone(audio, { from: 2600, to: 1800, at: 0.11, length: 0.05, gain: 0.03, type: "square" });
    case "open":
      return tone(audio, { from: 260, to: 620, length: 0.22, gain: 0.06 });
    case "success":
      tone(audio, { from: 523, length: 0.18, gain: 0.08, type: "triangle" });
      tone(audio, { from: 659, at: 0.1, length: 0.18, gain: 0.08, type: "triangle" });
      return tone(audio, { from: 784, at: 0.2, length: 0.4, gain: 0.09, type: "triangle" });
  }
}
