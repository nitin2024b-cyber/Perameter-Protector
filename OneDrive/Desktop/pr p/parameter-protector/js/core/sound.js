// Core Sound Module - Audio effects and notifications
(() => {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();

  function playTone(frequency, duration, volume = 0.1, type = 'sine') {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    
    osc.connect(gain);
    gain.connect(audioContext.destination);
    
    osc.frequency.value = frequency;
    osc.type = type;
    
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
    
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + duration / 1000);
  }

  window.Sound = {
    beep: () => playTone(800, 100, 0.05),
    success: () => {
      playTone(523.25, 100, 0.08);
      setTimeout(() => playTone(659.25, 150, 0.08), 120);
    },
    error: () => {
      playTone(330, 150, 0.08);
      setTimeout(() => playTone(220, 150, 0.08), 160);
    },
    click: () => playTone(600, 50, 0.05),
    notification: () => {
      playTone(1046.5, 80, 0.06);
      setTimeout(() => playTone(1318.5, 100, 0.06), 90);
    },
    play: (notes, duration = 100) => {
      notes.forEach((freq, i) => {
        setTimeout(() => playTone(freq, duration, 0.05), i * (duration + 10));
      });
    }
  };

  // Sound preferences
  try {
    const soundEnabled = localStorage.getItem('pp-sound') !== 'disabled';
    window.Sound.enabled = soundEnabled;
  } catch (_err) {
    window.Sound.enabled = true;
  }

  window.Sound.toggle = () => {
    window.Sound.enabled = !window.Sound.enabled;
    try {
      localStorage.setItem('pp-sound', window.Sound.enabled ? 'enabled' : 'disabled');
    } catch (_err) {}
  };
})();
(() => {
  "use strict";

  class SoundEngine {
    constructor(options = {}) {
      this.storageKey = options.storageKey || "pp-sound-enabled";
      this.enabled = options.enabled !== false;
      this.audioContext = null;
      this.masterGain = null;
    }

    getAudioContext() {
      if (typeof window === "undefined") return null;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!this.audioContext) {
        this.audioContext = new Ctx();
        this.masterGain = this.audioContext.createGain();
        this.masterGain.gain.value = 0.05;
        this.masterGain.connect(this.audioContext.destination);
      }
      return this.audioContext;
    }

    loadPreference() {
      try {
        const raw = window.localStorage.getItem(this.storageKey);
        if (raw === "0") this.enabled = false;
        if (raw === "1") this.enabled = true;
      } catch (_error) {
        // ignore storage errors
      }
    }

    persistPreference() {
      try {
        window.localStorage.setItem(this.storageKey, this.enabled ? "1" : "0");
      } catch (_error) {
        // ignore storage errors
      }
    }

    setEnabled(nextEnabled) {
      this.enabled = Boolean(nextEnabled);
      this.persistPreference();
    }

    toggle() {
      this.setEnabled(!this.enabled);
      return this.enabled;
    }

    beep(options = {}) {
      if (!this.enabled) return;
      const context = this.getAudioContext();
      if (!context || !this.masterGain) return;

      const now = context.currentTime;
      const frequency = Number.isFinite(options.frequency) ? options.frequency : 440;
      const duration = Number.isFinite(options.duration) ? options.duration : 0.08;
      const type = options.type || "sine";
      const gain = Number.isFinite(options.gain) ? options.gain : 0.25;

      const oscillator = context.createOscillator();
      const gainNode = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(gain, now + 0.008);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      oscillator.connect(gainNode);
      gainNode.connect(this.masterGain);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
    }

    playClick() {
      this.beep({ frequency: 520, duration: 0.06, type: "triangle", gain: 0.18 });
    }

    playSuccess() {
      this.beep({ frequency: 640, duration: 0.08, type: "triangle", gain: 0.22 });
      setTimeout(() => this.beep({ frequency: 860, duration: 0.09, type: "triangle", gain: 0.2 }), 45);
    }

    playError() {
      this.beep({ frequency: 220, duration: 0.11, type: "sawtooth", gain: 0.22 });
      setTimeout(() => this.beep({ frequency: 180, duration: 0.11, type: "sawtooth", gain: 0.2 }), 55);
    }

    bindButtons(selector = "[data-sound-click]") {
      if (typeof document === "undefined") return;
      const buttons = document.querySelectorAll(selector);
      buttons.forEach((button) => {
        if (button.dataset.ppSoundBound === "true") return;
        button.dataset.ppSoundBound = "true";
        button.addEventListener("click", () => this.playClick());
      });
    }

    init() {
      if (typeof window === "undefined") return;
      this.loadPreference();
      this.bindButtons();
    }
  }

  const soundEngine = new SoundEngine();

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => soundEngine.init());
    } else {
      soundEngine.init();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { SoundEngine, soundEngine };
  }

  if (typeof window !== "undefined") {
    window.SoundEngine = SoundEngine;
    window.ppSound = soundEngine;
  }
})();
