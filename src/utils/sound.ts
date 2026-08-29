/**
 * Web Audio API synthesizer for instant, low-latency audio effects and procedural background music
 * without relying on external audio files or network requests.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  public isMuted: boolean = false;
  public isMusicMuted: boolean = false;
  public musicVolume: number = 0.28;
  public soundVolume: number = 0.5;

  private musicInterval: any = null;
  private musicGainNode: GainNode | null = null;
  private musicStep: number = 0;
  private isMusicPlaying: boolean = false;

  constructor() {
    if (typeof window !== "undefined") {
      const storedMute = localStorage.getItem("soykgames_sound_mute");
      if (storedMute !== null) {
        this.isMuted = storedMute === "true";
      }
      const storedMusicMute = localStorage.getItem("soykgames_music_mute");
      if (storedMusicMute !== null) {
        this.isMusicMuted = storedMusicMute === "true";
      } else {
        // Default music enabled
        this.isMusicMuted = false;
      }
    }
  }

  private initCtx() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public setSoundMuted(muted: boolean) {
    this.isMuted = muted;
    if (typeof window !== "undefined") {
      localStorage.setItem("soykgames_sound_mute", String(muted));
    }
  }

  public setMusicMuted(muted: boolean) {
    this.isMusicMuted = muted;
    if (typeof window !== "undefined") {
      localStorage.setItem("soykgames_music_mute", String(muted));
    }
    if (muted) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  public setMusicVolume(vol: number) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.musicGainNode && this.ctx) {
      this.musicGainNode.gain.setValueAtTime(this.musicVolume * 0.15, this.ctx.currentTime);
    }
  }

  // ===================== SFX EFFECTS =====================

  public playClick() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(440, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.12 * this.soundVolume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    } catch {}
  }

  public playCorrect() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 arpeggio
      notes.forEach((freq, index) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + index * 0.07);

        gain.gain.setValueAtTime(0.18 * this.soundVolume, this.ctx.currentTime + index * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + index * 0.07 + 0.22);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(this.ctx.currentTime + index * 0.07);
        osc.stop(this.ctx.currentTime + index * 0.07 + 0.25);
      });
    } catch {}
  }

  public playWrong() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(90, this.ctx.currentTime + 0.35);

      gain.gain.setValueAtTime(0.2 * this.soundVolume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.36);
    } catch {}
  }

  public playTick() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.06 * this.soundVolume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.045);
    } catch {}
  }

  public playVictory() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const fanfare = [
        { freq: 523.25, time: 0.0, dur: 0.15 },
        { freq: 523.25, time: 0.15, dur: 0.15 },
        { freq: 523.25, time: 0.3, dur: 0.15 },
        { freq: 659.25, time: 0.45, dur: 0.3 },
        { freq: 783.99, time: 0.75, dur: 0.3 },
        { freq: 1046.5, time: 1.05, dur: 0.6 },
      ];

      fanfare.forEach((n) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(n.freq, this.ctx.currentTime + n.time);

        gain.gain.setValueAtTime(0.2 * this.soundVolume, this.ctx.currentTime + n.time);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + n.time + n.dur);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(this.ctx.currentTime + n.time);
        osc.stop(this.ctx.currentTime + n.time + n.dur + 0.05);
      });
    } catch {}
  }

  public playWin() {
    this.playVictory();
  }

  public playCelebration() {
    this.playVictory();
  }

  public playIncorrect() {
    this.playWrong();
  }

  public playFanfare() {
    this.playVictory();
  }

  // ===================== PROCEDURAL BACKGROUND MUSIC =====================

  public startMusic() {
    if (this.isMusicMuted || this.isMusicPlaying) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      this.isMusicPlaying = true;
      this.musicStep = 0;

      // Master music gain
      this.musicGainNode = this.ctx.createGain();
      this.musicGainNode.gain.setValueAtTime(this.musicVolume * 0.12, this.ctx.currentTime);
      this.musicGainNode.connect(this.ctx.destination);

      // Adventure geography progression: Cmaj -> Gmaj -> Amin -> Fmaj
      const chords = [
        [261.63, 329.63, 392.0],  // C4, E4, G4
        [196.00, 246.94, 293.66], // G3, B3, D4
        [220.00, 261.63, 329.63], // A3, C4, E4
        [174.61, 220.00, 261.63], // F3, A3, C4
      ];

      const melodyNotes = [
        523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 783.99, 659.25,
        587.33, 523.25, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1046.5
      ];

      const stepDuration = 480; // ms per beat

      const playChordNote = (freq: number, duration: number, isBass: boolean = false) => {
        if (!this.ctx || !this.musicGainNode || this.isMusicMuted) return;
        try {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();

          osc.type = isBass ? "triangle" : "sine";
          osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

          const vol = isBass ? 0.08 : 0.04;
          gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
          gain.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

          osc.connect(gain);
          gain.connect(this.musicGainNode);

          osc.start();
          osc.stop(this.ctx.currentTime + duration + 0.05);
        } catch {}
      };

      const playMelodyNote = (freq: number) => {
        if (!this.ctx || !this.musicGainNode || this.isMusicMuted) return;
        try {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();

          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

          gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.06, this.ctx.currentTime + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);

          osc.connect(gain);
          gain.connect(this.musicGainNode);

          osc.start();
          osc.stop(this.ctx.currentTime + 0.4);
        } catch {}
      };

      if (this.musicInterval) clearInterval(this.musicInterval);

      this.musicInterval = setInterval(() => {
        if (!this.isMusicPlaying || this.isMusicMuted || !this.ctx) return;
        const currentChordIndex = Math.floor(this.musicStep / 4) % chords.length;
        const chord = chords[currentChordIndex];

        // Bass on beat 0
        if (this.musicStep % 4 === 0) {
          playChordNote(chord[0] / 2, 1.8, true);
        }

        // Soft pad harmonic note
        const noteIndex = this.musicStep % chord.length;
        playChordNote(chord[noteIndex], 0.9, false);

        // Melody line
        const melFreq = melodyNotes[this.musicStep % melodyNotes.length];
        if (this.musicStep % 2 === 0 || Math.random() > 0.4) {
          playMelodyNote(melFreq);
        }

        this.musicStep = (this.musicStep + 1) % 32;
      }, stepDuration);
    } catch {}
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    if (this.musicGainNode && this.ctx) {
      try {
        this.musicGainNode.gain.setValueAtTime(0, this.ctx.currentTime);
      } catch {}
    }
  }

  public toggleMusic(): boolean {
    this.setMusicMuted(!this.isMusicMuted);
    return !this.isMusicMuted;
  }
}

export const sounds = new SoundEngine();
