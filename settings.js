/* =====================================
   VEYLORA WORLD
   GAME SETTINGS SYSTEM
   Developer: @yzzimsd
===================================== */

const SettingsSystem = {
  storageKey: "veylora_world_settings",

  defaults: {
    language: "English",
    musicEnabled: true,
    soundEnabled: true,
    musicVolume: 70,
    soundVolume: 80,
    graphicsQuality: "High",
    cameraMode: "Third Person",
    fullscreen: false,
    textSize: "Normal",
    showSubtitles: true,
    showNotifications: true,
    vibration: true,
    controlType: "Keyboard",
    autoSave: true
  },

  settings: {},

  init() {
    this.settings = { ...this.defaults };

    try {
      const saved = localStorage.getItem(this.storageKey);

      if (saved) {
        const parsed = JSON.parse(saved);

        for (const key of Object.keys(this.defaults)) {
          if (typeof parsed[key] === typeof this.defaults[key]) {
            this.settings[key] = parsed[key];
          }
        }
      }
    } catch (error) {
      console.warn("Could not load settings.");
    }

    return this.getAll();
  },

  getAll() {
    return { ...this.settings };
  },

  get(key) {
    return this.settings[key];
  },

  set(key, value) {
    if (!(key in this.defaults)) return false;

    const defaultValue = this.defaults[key];

    if (typeof value !== typeof defaultValue) {
      return false;
    }

    if (
      key === "musicVolume" ||
      key === "soundVolume"
    ) {
      if (!Number.isFinite(value)) return false;

      value = Math.max(0, Math.min(100, value));
    }

    this.settings[key] = value;
    this.save();

    return true;
  },

  save() {
    try {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(this.settings)
      );

      return true;
    } catch (error) {
      console.error("Settings could not be saved.");
      return false;
    }
  },

  reset() {
    this.settings = { ...this.defaults };
    this.save();

    return this.getAll();
  },

  getLanguages() {
    return [
      "English",
      "Filipino",
      "Japanese",
      "Korean",
      "Chinese (Simplified)",
      "Chinese (Traditional)",
      "Spanish",
      "French",
      "German",
      "Portuguese",
      "Arabic",
      "Indonesian",
      "Thai",
      "Vietnamese"
    ];
  },

  getGraphicsOptions() {
    return ["Low", "Medium", "High", "Ultra"];
  },

  getCameraOptions() {
    return ["Third Person", "First Person"];
  },

  getTextOptions() {
    return ["Small", "Normal", "Large"];
  }
};

window.SettingsSystem = SettingsSystem;
