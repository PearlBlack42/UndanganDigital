import type { MusicTrackOption } from '../types/event';
import { DEFAULT_MUSIC_PRESETS } from './eventConfig';

interface MelodyStep {
  freq: number;
  duration: number;
}

// 1. Silent Night motif in C Major (warm low volume)
const SILENT_NIGHT_MELODY: MelodyStep[] = [
  { freq: 392.0, duration: 0.9 },
  { freq: 440.0, duration: 0.45 },
  { freq: 392.0, duration: 0.65 },
  { freq: 329.63, duration: 1.4 },
  { freq: 392.0, duration: 0.9 },
  { freq: 440.0, duration: 0.45 },
  { freq: 392.0, duration: 0.65 },
  { freq: 329.63, duration: 1.4 },
  { freq: 587.33, duration: 1.0 },
  { freq: 587.33, duration: 0.55 },
  { freq: 493.88, duration: 1.4 },
  { freq: 523.25, duration: 1.0 },
  { freq: 523.25, duration: 0.55 },
  { freq: 392.0, duration: 1.4 },
  { freq: 440.0, duration: 0.9 },
  { freq: 440.0, duration: 0.5 },
  { freq: 523.25, duration: 0.9 },
  { freq: 493.88, duration: 0.45 },
  { freq: 440.0, duration: 0.65 },
  { freq: 392.0, duration: 0.9 },
  { freq: 440.0, duration: 0.45 },
  { freq: 392.0, duration: 0.65 },
  { freq: 329.63, duration: 1.5 },
];

// 2. Joy to the World motif in C Major
const JOY_TO_THE_WORLD_MELODY: MelodyStep[] = [
  { freq: 523.25, duration: 0.8 },
  { freq: 493.88, duration: 0.6 },
  { freq: 440.0, duration: 0.45 },
  { freq: 392.0, duration: 1.0 },
  { freq: 349.23, duration: 0.45 },
  { freq: 329.63, duration: 0.8 },
  { freq: 293.66, duration: 0.8 },
  { freq: 261.63, duration: 1.3 },
  { freq: 392.0, duration: 0.5 },
  { freq: 440.0, duration: 0.9 },
  { freq: 440.0, duration: 0.5 },
  { freq: 493.88, duration: 0.9 },
  { freq: 493.88, duration: 0.5 },
  { freq: 523.25, duration: 1.4 },
];

// 3. O Holy Night motif in F Major (gentle arpeggio feel)
const O_HOLY_NIGHT_MELODY: MelodyStep[] = [
  { freq: 440.0, duration: 1.1 },
  { freq: 440.0, duration: 0.6 },
  { freq: 440.0, duration: 0.8 },
  { freq: 523.25, duration: 1.2 },
  { freq: 523.25, duration: 0.6 },
  { freq: 587.33, duration: 1.0 },
  { freq: 523.25, duration: 0.6 },
  { freq: 440.0, duration: 0.8 },
  { freq: 349.23, duration: 1.4 },
  { freq: 440.0, duration: 0.9 },
  { freq: 466.16, duration: 0.6 },
  { freq: 523.25, duration: 0.9 },
  { freq: 440.0, duration: 0.6 },
  { freq: 392.0, duration: 1.6 },
];

const PRESET_MELODIES: Record<string, MelodyStep[]> = {
  'preset-silent-night': SILENT_NIGHT_MELODY,
  'preset-joy-to-the-world': JOY_TO_THE_WORLD_MELODY,
  'preset-o-holy-night': O_HOLY_NIGHT_MELODY,
};

class AmbientChristmasPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private activeTrack: MusicTrackOption = DEFAULT_MUSIC_PRESETS[0];
  private isPlaying = false;
  private stepIndex = 0;
  private timerId: number | null = null;

  public getCurrentTrackId(): string {
    return this.activeTrack.id;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public async start(track?: MusicTrackOption): Promise<boolean> {
    if (track) {
      const changed =
        track.id !== this.activeTrack.id ||
        track.source !== this.activeTrack.source ||
        track.url !== this.activeTrack.url;
      this.activeTrack = track;
      if (changed && this.isPlaying) {
        this.stopPlaybackOnly();
      }
    }

    if (this.activeTrack.source === 'upload' && this.activeTrack.url) {
      return this.startAudioElement(this.activeTrack.url);
    }

    return this.startSynth();
  }

  public async switchTrack(track: MusicTrackOption): Promise<boolean> {
    const wasPlaying = this.isPlaying;
    this.stop();
    this.activeTrack = track;
    this.stepIndex = 0;
    if (wasPlaying) {
      return this.start(track);
    }
    return false;
  }

  public stop(): void {
    this.isPlaying = false;
    this.stopPlaybackOnly();
  }

  private stopPlaybackOnly(): void {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => undefined);
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
    }
  }

  private async startAudioElement(url: string): Promise<boolean> {
    try {
      if (!this.audioEl) {
        this.audioEl = new Audio();
        this.audioEl.loop = true;
        this.audioEl.volume = 0.5;
      }
      if (this.audioEl.src !== new URL(url, window.location.origin).href) {
        this.audioEl.src = url;
      }
      this.audioEl.loop = true;
      await this.audioEl.play();
      this.isPlaying = true;
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  private async startSynth(): Promise<boolean> {
    if (this.isPlaying && this.ctx?.state === 'running') return true;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.14, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }

      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      if (this.ctx.state !== 'running') {
        this.isPlaying = false;
        return false;
      }

      this.isPlaying = true;
      if (this.timerId === null) {
        this.scheduleNext();
      }
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  private scheduleNext(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;

    const melody = PRESET_MELODIES[this.activeTrack.id] || SILENT_NIGHT_MELODY;
    const note = melody[this.stepIndex % melody.length];
    this.stepIndex += 1;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(note.freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(note.freq * 2, now);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.08, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.32, now + 0.04);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + note.duration * 1.15);

    osc.connect(noteGain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + note.duration * 1.2);
    harmonic.stop(now + note.duration * 1.2);

    this.timerId = window.setTimeout(() => {
      this.scheduleNext();
    }, note.duration * 1000);
  }
}

export const ambientPlayer = new AmbientChristmasPlayer();
