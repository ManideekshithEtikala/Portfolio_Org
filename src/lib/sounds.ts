class SoundSystem {
  private ctx: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const resumeAudio = () => {
        this.init();
        if (this.ctx) {
          if (this.ctx.state === 'suspended') {
            this.ctx.resume().then(() => {
              if (this.ctx && this.ctx.state === 'running') {
                window.removeEventListener('click', resumeAudio);
                window.removeEventListener('pointerdown', resumeAudio);
                window.removeEventListener('keydown', resumeAudio);
              }
            }).catch(() => {});
          } else if (this.ctx.state === 'running') {
            window.removeEventListener('click', resumeAudio);
            window.removeEventListener('pointerdown', resumeAudio);
            window.removeEventListener('keydown', resumeAudio);
          }
        }
      };
      window.addEventListener('click', resumeAudio);
      window.addEventListener('pointerdown', resumeAudio);
      window.addEventListener('keydown', resumeAudio);
    }
  }

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public playHover() {
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      // Sine wave is clean for high-frequency ticks
      osc.type = 'sine';
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.exponentialRampToValueAtTime(1050, now + 0.08);
      
      // Volume envelope: clicky but gentle decay
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.08);
    } catch (e) {
      // Browser autoplay policy safety catch
    }
  }

  public playClick() {
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      
      // Dual oscillator click for structural thickness
      const osc1 = this.ctx.createOscillator(); // High-frequency click
      const osc2 = this.ctx.createOscillator(); // Low-frequency thud
      const gain = this.ctx.createGain();
      
      // Triangle wave gives a rounder, more professional sci-fi button click than square wave
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(850, now);
      osc1.frequency.exponentialRampToValueAtTime(350, now + 0.1);
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(180, now);
      osc2.frequency.exponentialRampToValueAtTime(80, now + 0.06);
      
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc1.start(now);
      osc2.start(now);
      
      osc1.stop(now + 0.1);
      osc2.stop(now + 0.1);
    } catch (e) {
      // Safety catch
    }
  }

  public playBoot() {
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const duration = 1.2;
      
      // Create four-voice synthesizer chord (beautiful major 7th / open fifth cyber chord)
      // Voices: A2 (110Hz), E3 (165Hz), A3 (220Hz), E4 (330Hz), A4 (440Hz)
      const frequencies = [110, 165, 220, 330, 440];
      const oscillators: OscillatorNode[] = [];
      
      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(0.1, now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      // Futuristic sweep upwards (wah sound opening up)
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.exponentialRampToValueAtTime(1500, now + 0.7);
      
      frequencies.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        // Alternate wave types to create richness
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        // Slightly sweep pitch upwards
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + duration * 0.8);
        
        osc.connect(filter);
        oscillators.push(osc);
      });
      
      filter.connect(masterGain);
      masterGain.connect(this.ctx.destination);
      
      oscillators.forEach(osc => {
        osc.start(now);
        osc.stop(now + duration);
      });
    } catch (e) {
      // Safety catch
    }
  }

  public playTransition() {
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const duration = 0.75;
      
      // 1. Deep Whoosh (Bass/Sub-bass rumble)
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      const filter1 = this.ctx.createBiquadFilter();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(180, now);
      osc1.frequency.exponentialRampToValueAtTime(60, now + duration);
      
      filter1.type = 'lowpass';
      filter1.frequency.setValueAtTime(320, now);
      filter1.frequency.exponentialRampToValueAtTime(70, now + duration);
      
      gain1.gain.setValueAtTime(0.09, now);
      gain1.gain.linearRampToValueAtTime(0.04, now + 0.25);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      
      osc1.connect(filter1);
      filter1.connect(gain1);
      gain1.connect(this.ctx.destination);
      
      // 2. High-Tech Digital Slide Sweep
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      const filter2 = this.ctx.createBiquadFilter();
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(800, now);
      osc2.frequency.exponentialRampToValueAtTime(180, now + 0.4);
      
      filter2.type = 'bandpass';
      filter2.frequency.setValueAtTime(550, now);
      filter2.Q.setValueAtTime(4, now);
      
      gain2.gain.setValueAtTime(0.012, now);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      
      osc2.connect(filter2);
      filter2.connect(gain2);
      gain2.connect(this.ctx.destination);
      
      osc1.start(now);
      osc2.start(now);
      
      osc1.stop(now + duration);
      osc2.stop(now + 0.4);
    } catch (e) {
      // Safety catch
    }
  }
}

export const sounds = new SoundSystem();
export default sounds;
