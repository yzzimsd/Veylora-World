/* =====================================
   VEYLORA WORLD
   AUDIO SYSTEM
   Developer: @yzzimsd
===================================== */

const AudioSystem = {
  context: null,
  master: null,
  musicGain: null,
  effectsGain: null,
  musicEnabled: true,
  effectsEnabled: true,
  masterEnabled: true,
  musicVolume: 0.7,
  effectsVolume: 0.8,
  initialized: false,
  musicTimer: null,

  init() {
    if (this.initialized) return;

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      console.warn("Audio is not supported.");
      return;
    }

    this.context = new AudioContextClass();

    this.master = this.context.createGain();
    this.musicGain = this.context.createGain();
    this.effectsGain = this.context.createGain();

    this.musicGain.connect(this.master);
    this.effectsGain.connect(this.master);
    this.master.connect(this.context.destination);

    this.initialized = true;
    this.updateVolumes();
  },

  async unlock() {
    if (!this.initialized) this.init();
    if (!this.context) return;

    if (this.context.state === "suspended") {
      await this.context.resume();
    }
  },

  updateVolumes() {
    if (!this.initialized) return;

    this.master.gain.value =
      this.masterEnabled ? 1 : 0;

    this.musicGain.gain.value =
      this.musicEnabled ? this.musicVolume : 0;

    this.effectsGain.gain.value =
      this.effectsEnabled ? this.effectsVolume : 0;
  },

  setMaster(enabled) {
    this.masterEnabled = Boolean(enabled);
    this.updateVolumes();
  },

  setMusic(enabled) {
    this.musicEnabled = Boolean(enabled);
    this.updateVolumes();
  },

  setEffects(enabled) {
    this.effectsEnabled = Boolean(enabled);
    this.updateVolumes();
  },

  setMusicVolume(value) {
    this.musicVolume = Math.max(0, Math.min(1, Number(value)));
    this.updateVolumes();
  },

  setEffectsVolume(value) {
    this.effectsVolume = Math.max(0, Math.min(1, Number(value)));
    this.updateVolumes();
  },

  playTone(frequency, duration = 0.15, type = "sine") {
    if (!this.context || !this.masterEnabled ||
        !this.effectsEnabled) return;

    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(
      0.001, this.context.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.15, this.context.currentTime + 0.02
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001, this.context.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(this.effectsGain);

    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  },

  playButton() {
    this.playTone(650, 0.09);
  },

  playJump() {
    this.playTone(420, 0.18, "triangle");
  },

  playNotification() {
    this.playTone(780, 0.12);
    setTimeout(() => this.playTone(980, 0.16), 120);
  },

  startMusic() {
    if (!this.initialized || this.musicTimer) return;

    const notes = [261.63, 329.63, 392, 329.63];
    let index = 0;

    const playNext = () => {
      if (!this.musicEnabled || !this.masterEnabled) return;

      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = notes[index];

      gain.gain.value = 0.045;

      oscillator.connect(gain);
      gain.connect(this.musicGain);

      oscillator.start();
      oscillator.stop(this.context.currentTime + 0.7);

      index = (index + 1) % notes.length;
    };

    playNext();

    this.musicTimer = setInterval(playNext, 900);
  },

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  },

  stop() {
    this.stopMusic();

    if (this.context && this.context.state !== "closed") {
      this.context.close();
    }

    this.context = null;
    this.initialized = false;
  }
};

window.AudioSystem = AudioSystem;
