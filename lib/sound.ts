// Web Audio API synthesised sound effects for Code Quest
// Built for modular retro 8-bit sound design. Works out-of-the-box in client environment.

class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;

  private initCtx() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      // Create audio context on first user interaction or trigger
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    // Resume context if suspended (common browser security constraint)
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public play(type: "coin" | "crystal" | "checkpoint" | "chest" | "defeat" | "hit" | "win" | "reset") {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      switch (type) {
        case "coin": {
          // Double chirp coin sound (classic synth effect)
          osc.type = "sine";
          osc.frequency.setValueAtTime(587.33, now); // D5
          osc.frequency.setValueAtTime(880, now + 0.08); // A5
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
          osc.start(now);
          osc.stop(now + 0.35);
          break;
        }
        case "crystal": {
          // Shimmering high pitch crystal sound
          osc.type = "triangle";
          osc.frequency.setValueAtTime(1046.50, now); // C6
          osc.frequency.exponentialRampToValueAtTime(2093.00, now + 0.15); // C7
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
          osc.start(now);
          osc.stop(now + 0.4);
          break;
        }
        case "checkpoint": {
          // Melodic upward chime for checkpoint activation
          osc.type = "sine";
          const frequencies = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
          const step = 0.06;
          frequencies.forEach((freq, idx) => {
            osc.frequency.setValueAtTime(freq, now + idx * step);
          });
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
          osc.start(now);
          osc.stop(now + 0.4);
          break;
        }
        case "chest": {
          // Low wood opening creak followed by high shininess
          osc.type = "triangle";
          osc.frequency.setValueAtTime(150, now);
          osc.frequency.linearRampToValueAtTime(300, now + 0.15);
          osc.frequency.exponentialRampToValueAtTime(600, now + 0.3);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
          osc.start(now);
          osc.stop(now + 0.5);
          break;
        }
        case "hit": {
          // Heavy thud / wall collision sound
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(120, now);
          osc.frequency.linearRampToValueAtTime(40, now + 0.12);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.start(now);
          osc.stop(now + 0.15);
          break;
        }
        case "defeat": {
          // Descending explosion / fail sound
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(300, now);
          osc.frequency.exponentialRampToValueAtTime(50, now + 0.6);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
          osc.start(now);
          osc.stop(now + 0.65);
          break;
        }
        case "win": {
          // Glorious major chord victory arpeggio
          osc.type = "triangle";
          const winNotes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; // C5, E5, G5, C6, E6, G6
          const step = 0.08;
          winNotes.forEach((freq, idx) => {
            osc.frequency.setValueAtTime(freq, now + idx * step);
          });
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
          osc.start(now);
          osc.stop(now + 0.85);
          break;
        }
        case "reset": {
          // Slide down sound
          osc.type = "sine";
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.linearRampToValueAtTime(220, now + 0.25);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.start(now);
          osc.stop(now + 0.28);
          break;
        }
      }
    } catch (e) {
      console.warn("Audio Context playback failed or blocked:", e);
    }
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }
}

export const sound = new SoundManager();
