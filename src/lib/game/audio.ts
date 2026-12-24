type AudioScene = 'menu' | 'arena' | 'boss';

type AudioEngine = {
  unlock: () => void;
  play: (name: string) => void;
  startMusic: (scene: AudioScene) => void;
  setScene: (scene: AudioScene) => void;
  setMusicVolume: (value: number) => void;
  setSfxVolume: (value: number) => void;
  setMuted: (value: boolean) => void;
  dispose: () => void;
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function createGameAudio(): AudioEngine {
  const AudioContextClass = typeof window !== 'undefined' ? (window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) : undefined;
  let context: AudioContext | null = null;
  let musicGain: GainNode | null = null;
  let sfxGain: GainNode | null = null;
  let timer: number | null = null;
  let scene: AudioScene = 'menu';
  let muted = false;
  let musicVolume = 0.22;
  let sfxVolume = 0.55;
  let step = 0;
  let nextBeat = 0;

  const ensure = () => {
    if (!AudioContextClass) return null;
    if (!context) {
      context = new AudioContextClass();
      musicGain = context.createGain();
      sfxGain = context.createGain();
      musicGain.gain.value = musicVolume;
      sfxGain.gain.value = sfxVolume;
      musicGain.connect(context.destination);
      sfxGain.connect(context.destination);
    }
    return context;
  };

  const tone = (frequency: number, duration: number, wave: OscillatorType, volume: number, bus: GainNode, at?: number) => {
    const ctx = ensure();
    if (!ctx || muted) return;
    const start = at ?? ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(Math.max(35, frequency), start);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(bus);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.025);
  };

  const patterns: Record<AudioScene, { bpm: number; notes: number[]; bass: number[] }> = {
    menu: { bpm: 92, notes: [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784, 659, 587, 494, 440], bass: [98, 0, 147, 0, 110, 0, 165, 0] },
    arena: { bpm: 116, notes: [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 988, 880, 784, 659, 587], bass: [131, 0, 196, 0, 147, 0, 220, 0] },
    boss: { bpm: 132, notes: [392, 466, 587, 466, 349, 440, 523, 440, 392, 466, 587, 698, 587, 523, 466, 440], bass: [98, 0, 117, 0, 87, 0, 131, 0] },
  };

  const schedule = () => {
    const ctx = ensure();
    if (!ctx || !musicGain || muted || ctx.state !== 'running') return;
    const pattern = patterns[scene];
    const beat = 60 / pattern.bpm / 2;
    while (nextBeat < ctx.currentTime + 0.16) {
      const note = pattern.notes[step % pattern.notes.length];
      const bass = pattern.bass[step % pattern.bass.length];
      if (note) tone(note, beat * 0.72, 'square', 0.018, musicGain, nextBeat);
      if (bass) tone(bass, beat * 1.45, 'triangle', 0.035, musicGain, nextBeat);
      nextBeat += beat;
      step += 1;
    }
  };

  const startMusic = (nextScene: AudioScene) => {
    scene = nextScene;
    const ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    if (timer === null) {
      nextBeat = ctx.currentTime + 0.05;
      timer = window.setInterval(schedule, 80);
    }
  };

  const play = (name: string) => {
    const ctx = ensure();
    if (!ctx || !sfxGain || muted) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    const sounds: Record<string, [number, number, OscillatorType, number]> = {
      gem: [880, 0.16, 'sine', 0.075],
      card: [660, 0.19, 'triangle', 0.065],
      boss: [105, 0.38, 'sawtooth', 0.07],
      hurt: [145, 0.2, 'sawtooth', 0.055],
      sword: [310, 0.12, 'triangle', 0.045],
      level: [740, 0.28, 'square', 0.06],
      ui: [520, 0.08, 'sine', 0.035],
      spark: [920, 0.15, 'sine', 0.05],
      fire: [180, 0.2, 'sawtooth', 0.045],
    };
    const [frequency, duration, wave, volume] = sounds[name] ?? sounds.ui;
    tone(frequency, duration, wave, volume, sfxGain, now);
    if (name === 'level' || name === 'gem') tone(frequency * 1.5, duration * 0.7, 'sine', volume * 0.55, sfxGain, now + 0.07);
  };

  return {
    unlock: () => { const ctx = ensure(); if (ctx?.state === 'suspended') void ctx.resume(); },
    play,
    startMusic,
    setScene: (nextScene) => { if (scene !== nextScene) { scene = nextScene; step = 0; const ctx = ensure(); if (ctx) nextBeat = ctx.currentTime + 0.04; } },
    setMusicVolume: (value) => { musicVolume = clamp(value); if (musicGain) musicGain.gain.setTargetAtTime(musicVolume, context?.currentTime ?? 0, 0.04); },
    setSfxVolume: (value) => { sfxVolume = clamp(value); if (sfxGain) sfxGain.gain.setTargetAtTime(sfxVolume, context?.currentTime ?? 0, 0.04); },
    setMuted: (value) => { muted = value; },
    dispose: () => { if (timer !== null) window.clearInterval(timer); timer = null; if (context) void context.close(); context = null; },
  };
}
