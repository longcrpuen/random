/**
 * Procedural Cow Moo SFX for "Ai Bị Hút?" — Phase 3f
 * Cute cartoon cow moo synthesized using Web Audio API formants and pitch glide.
 */
export function synthesizeCowMoo(ctx: AudioContext, destination: AudioNode): void {
  const now = ctx.currentTime;
  const duration = 0.9;

  // 1. Voice fundamental oscillator (warm sawtooth with formant filtering)
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';

  // Pitch envelope: starts around 130 Hz (Moo), glides up slightly to 160 Hz, then eases down to 110 Hz
  osc.frequency.setValueAtTime(130, now);
  osc.frequency.linearRampToValueAtTime(155, now + 0.25);
  osc.frequency.exponentialRampToValueAtTime(110, now + duration);

  // 2. Formant filters for "M-O-O-O" vowel sound
  const formant1 = ctx.createBiquadFilter();
  formant1.type = 'bandpass';
  formant1.frequency.setValueAtTime(450, now);
  formant1.Q.setValueAtTime(4.0, now);

  const formant2 = ctx.createBiquadFilter();
  formant2.type = 'lowpass';
  formant2.frequency.setValueAtTime(900, now);
  formant2.Q.setValueAtTime(2.0, now);

  // 3. Gain envelope (gentle attack, sustain, soft release)
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.22, now + 0.12);
  gain.gain.setValueAtTime(0.20, now + 0.55);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  // Connect graph
  osc.connect(formant1);
  formant1.connect(formant2);
  formant2.connect(gain);
  gain.connect(destination);

  osc.start(now);
  osc.stop(now + duration);
}
