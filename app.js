/* =====================================
   VEYLORA WORLD
   MAIN APPLICATION
   Developer: @yzzimsd
===================================== */

const App = {
  initialized: false,
  currentScreen: "intro",

  settings: {
    masterSound: true,
    music: true,
    soundEffects: true,
    environmentSounds: true,
    musicVolume: 0.7,
    effectsVolume: 0.8
  },

  init() {
    if (this.initialized) return;

    this.initialized = true;

    this.loadSettings();
    this.setupButtons();
    this.showScreen("intro");

    console.log("Welcome to VEYLORA WORLD!");

    window.addEventListener("resize", () => {
      this.handleResize();
    });
  },

  showScreen(name) {
    this.currentScreen = name;

    document.querySelectorAll(".screen").forEach(screen => {
      screen.classList.add("hidden");
    });

    const screen = document.getElementById(name + "Screen");

    if (screen) {
      screen.classList.remove("hidden");
    }
  },

  setupButtons() {
    document.getElementById("enterButton")
      ?.addEventListener("click", () => {
        this.showScreen("menu");
      });

    document.getElementById("settingsButton")
      ?.addEventListener("click", () => {
        this.showScreen("settings");
      });

    document.querySelectorAll("[data-back]")
      .forEach(button => {
        button.addEventListener("click", () => {
          this.showScreen(button.dataset.back);
        });
      });

    document.getElementById("soundToggle")
      ?.addEventListener("click", () => {
        this.toggleSound();
      });
  },

  toggleSound() {
    this.settings.masterSound =
      !this.settings.masterSound;

    this.saveSettings();

    console.log(
      "Master Sound:",
      this.settings.masterSound ? "ON" : "OFF"
    );
  },

  setMusicVolume(value) {
    this.settings.musicVolume = Number(value);
    this.saveSettings();
  },

  setEffectsVolume(value) {
    this.settings.effectsVolume = Number(value);
    this.saveSettings();
  },

  loadSettings() {
    try {
      const saved = localStorage.getItem(
        "veyloraSettings"
      );

      if (saved) {
        this.settings = {
          ...this.settings,
          ...JSON.parse(saved)
        };
      }
    } catch (error) {
      console.warn("Could not load settings.");
    }
  },

  saveSettings() {
    try {
      localStorage.setItem(
        "veyloraSettings",
        JSON.stringify(this.settings)
      );
    } catch (error) {
      console.warn("Could not save settings.");
    }
  },

  handleResize() {
    if (
      window.World &&
      typeof window.World.resize === "function"
    ) {
      window.World.resize();
    }
  }
};

window.App = App;

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
