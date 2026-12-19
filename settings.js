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
                    if (
                        parsed[key] !== undefined &&
                        typeof parsed[key] === typeof this.defaults[key]
                    ) {
                        this.settings[key] = parsed[key];
                    }
                }
            }
        } catch (error) {
            console.warn("Could not load settings:", error);
        }

        this.syncSaveSystem();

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

        if (key === "musicVolume" || key === "soundVolume") {
            if (!Number.isFinite(value)) return false;

            value = Math.max(0, Math.min(100, value));
        }

        if (key === "graphicsQuality") {
            if (!this.getGraphicsOptions().includes(value)) return false;
        }

        if (key === "cameraMode") {
            if (!this.getCameraOptions().includes(value)) return false;
        }

        if (key === "textSize") {
            if (!this.getTextOptions().includes(value)) return false;
        }

        if (key === "language") {
            if (!this.getLanguages().includes(value)) return false;
        }

        this.settings[key] = value;

        this.save();

        if (key === "autoSave") {
            this.syncSaveSystem();
        }

        if (key === "fullscreen") {
            this.applyFullscreen(value);
        }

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
            console.error("Settings could not be saved:", error);
            return false;
        }
    },

    reset() {
        this.settings = { ...this.defaults };

        this.save();
        this.syncSaveSystem();

        return this.getAll();
    },

    // Connect auto-save preference to SavingSystem.
    syncSaveSystem() {
        if (
            window.SavingSystemInstance &&
            typeof window.SavingSystemInstance.setAutoSave === "function"
        ) {
            window.SavingSystemInstance.setAutoSave(
                this.settings.autoSave
            );
        }
    },

    // Request fullscreen only after a player interaction.
    async applyFullscreen(enabled) {
        if (!enabled) {
            if (document.fullscreenElement) {
                try {
                    await document.exitFullscreen();
                } catch (error) {
                    console.warn("Could not exit fullscreen:", error);
                }
            }

            return false;
        }

        if (document.fullscreenElement) return true;

        try {
            const target = document.documentElement;

            if (target.requestFullscreen) {
                await target.requestFullscreen();
                return true;
            }

            console.warn("Fullscreen is not supported by this browser.");
            return false;

        } catch (error) {
            console.warn(
                "Fullscreen requires a user interaction or browser permission:",
                error
            );

            return false;
        }
    },

    // Useful when fullscreen is changed through the browser.
    updateFullscreenStatus() {
        const active = Boolean(document.fullscreenElement);

        this.settings.fullscreen = active;
        this.save();

        return active;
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
    },

    getControlOptions() {
        return ["Keyboard", "Touch", "Controller"];
    }
};

// Track fullscreen changes.
document.addEventListener("fullscreenchange", () => {
    if (window.SettingsSystem) {
        window.SettingsSystem.updateFullscreenStatus();
    }
});

window.SettingsSystem = SettingsSystem;
