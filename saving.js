class SavingSystem {
    constructor() {
        this.storageKey = "veylora_world_saves_v2";
        this.settingsKey = "veylora_world_save_settings";
        this.maxSlots = 5;
        this.lastSavedSlot = null;
        this.autoSaveEnabled = true;
        this.registeredSystems = {};
        this.loadSettings();
    }

    // Register game systems for saving.
    registerSystem(name, instance) {
        if (
            typeof name !== "string" ||
            !name.trim() ||
            !instance ||
            typeof instance !== "object"
        ) {
            return false;
        }

        this.registeredSystems[name] = instance;
        return true;
    }

    unregisterSystem(name) {
        delete this.registeredSystems[name];
    }

    // Read save settings.
    loadSettings() {
        try {
            const settings = JSON.parse(
                localStorage.getItem(this.settingsKey) || "{}"
            );

            this.autoSaveEnabled =
                settings.autoSaveEnabled !== false;
        } catch (error) {
            this.autoSaveEnabled = true;
        }
    }

    saveSettings() {
        try {
            localStorage.setItem(
                this.settingsKey,
                JSON.stringify({
                    autoSaveEnabled: this.autoSaveEnabled
                })
            );
            return true;
        } catch (error) {
            console.error("Could not save settings:", error);
            return false;
        }
    }

    setAutoSave(enabled) {
        this.autoSaveEnabled = Boolean(enabled);
        this.saveSettings();
        return this.autoSaveEnabled;
    }

    isAutoSaveEnabled() {
        return this.autoSaveEnabled;
    }

    // Read all save slots.
    getAllSlots() {
        try {
            return JSON.parse(
                localStorage.getItem(this.storageKey) || "{}"
            );
        } catch (error) {
            console.error("Could not read save data:", error);
            return {};
        }
    }

    writeSlots(slots) {
        try {
            localStorage.setItem(
                this.storageKey,
                JSON.stringify(slots)
            );
            return true;
        } catch (error) {
            console.error("Save storage error:", error);

            return false;
        }
    }

    // Create a plain-data snapshot.
    createSnapshot() {
        const snapshot = {};

        for (const [name, system] of Object.entries(
            this.registeredSystems
        )) {
            try {
                snapshot[name] = JSON.parse(
                    JSON.stringify(system)
                );
            } catch (error) {
                console.warn(
                    "Could not serialize system:",
                    name,
                    error
                );
            }
        }

        return snapshot;
    }

    // Save into a selected slot.
    saveSlot(slotId, data, metadata = {}, overwrite = false) {
        const slot = Number(slotId);

        if (
            !Number.isInteger(slot) ||
            slot < 1 ||
            slot > this.maxSlots
        ) {
            return {
                success: false,
                message: "Invalid save slot."
            };
        }

        const slots = this.getAllSlots();

        if (slots[slot] && !overwrite) {
            return {
                success: false,
                message: "This slot already contains a save."
            };
        }

        if (!data || typeof data !== "object" || Array.isArray(data)) {
            return {
                success: false,
                message: "Invalid game data."
            };
        }

        let safeData;

        try {
            safeData = JSON.parse(JSON.stringify(data));

            if (!safeData || typeof safeData !== "object") {
                throw new Error("Invalid snapshot");
            }
        } catch (error) {
            return {
                success: false,
                message: "Game data cannot be saved."
            };
        }

        const previousSave = slots[slot];

        slots[slot] = {
            schemaVersion: 2,
            slotId: slot,
            playerName:
                metadata.playerName ||
                previousSave?.playerName ||
                "New Player",
            location:
                metadata.location ||
                previousSave?.location ||
                "University Campus",
            playTime:
                Number(metadata.playTime) ||
                previousSave?.playTime ||
                0,
            createdAt:
                previousSave?.createdAt ||
                new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            data: safeData
        };

        if (!this.writeSlots(slots)) {
            return {
                success: false,
                message: "Unable to save. Storage may be full."
            };
        }

        this.lastSavedSlot = slot;

        return {
            success: true,
            slotId: slot,
            savedAt: slots[slot].updatedAt
        };
    }

    // Save registered systems into a selected slot.
    saveGame(slotId, metadata = {}, overwrite = false) {
        const snapshot = this.createSnapshot();

        if (!Object.keys(snapshot).length) {
            return {
                success: false,
                message: "No game systems have been registered."
            };
        }

        return this.saveSlot(
            slotId,
            snapshot,
            metadata,
            overwrite
        );
    }

    // Read a save without changing the running game.
    loadSlot(slotId) {
        const slot = Number(slotId);
        const save = this.getAllSlots()[slot];

        if (!save || !save.data) {
            return {
                success: false,
                message: "No save exists in this slot."
            };
        }

        this.lastSavedSlot = slot;

        return {
            success: true,
            slotId: slot,
            playerName: save.playerName,
            location: save.location,
            playTime: save.playTime,
            savedAt: save.updatedAt,
            data: JSON.parse(JSON.stringify(save.data))
        };
    }

    // Restore only registered systems.
    // Special Three.js objects need dedicated restore methods.
    restoreGame(slotId) {
        const result = this.loadSlot(slotId);

        if (!result.success) {
            return result;
        }

        const restored = [];
        const skipped = [];

        for (const [name, savedState] of Object.entries(result.data)) {
            const system = this.registeredSystems[name];

            if (!system || !savedState) {
                skipped.push(name);
                continue;
            }

            try {
                if (typeof system.loadState === "function") {
                    system.loadState(
                        JSON.parse(JSON.stringify(savedState))
                    );
                } else {
                    skipped.push(name);
                    continue;
                }

                restored.push(name);
            } catch (error) {
                console.error("Restore failed:", name, error);
                skipped.push(name);
            }
        }

        return {
            success: restored.length > 0,
            slotId: result.slotId,
            restoredSystems: restored,
            skippedSystems: skipped
        };
    }

    // Show all five slots.
    getSlots() {
        const slots = this.getAllSlots();

        return Array.from(
            { length: this.maxSlots },
            (_, index) => {
                const slotId = index + 1;
                const save = slots[slotId];

                if (!save) {
                    return {
                        slotId,
                        occupied: false,
                        label: "Empty Slot"
                    };
                }

                return {
                    slotId,
                    occupied: true,
                    playerName: save.playerName,
                    location: save.location,
                    playTime: save.playTime,
                    createdAt: save.createdAt,
                    updatedAt: save.updatedAt
                };
            }
        );
    }

    // Find the newest save.
    getMostRecentSlot() {
        const slots = this.getAllSlots();

        const saves = Object.values(slots)
            .filter(save => save && save.updatedAt)
            .sort(
                (a, b) =>
                    new Date(b.updatedAt) -
                    new Date(a.updatedAt)
            );

        return saves.length ? saves[0].slotId : null;
    }

    // Continue from the newest save.
    continueGame() {
        const slot = this.getMostRecentSlot();

        if (!slot) {
            return {
                success: false,
                message: "No saved game found."
            };
        }

        return this.loadSlot(slot);
    }

    // Delete one selected save.
    deleteSlot(slotId) {
        const slot = Number(slotId);
        const slots = this.getAllSlots();

        if (!slots[slot]) {
            return {
                success: false,
                message: "This slot is already empty."
            };
        }

        delete slots[slot];

        if (!this.writeSlots(slots)) {
            return {
                success: false,
                message: "Could not delete save."
            };
        }

        if (this.lastSavedSlot === slot) {
            this.lastSavedSlot = null;
        }

        return {
            success: true,
            message: "Save deleted successfully."
        };
    }

    // Auto-save must be called by the game at a checkpoint.
    autoSave(data, metadata = {}) {
        if (!this.autoSaveEnabled) {
            return {
                success: false,
                message: "Auto-save is disabled."
            };
        }

        const slots = this.getAllSlots();

        let slot = this.lastSavedSlot;

        if (!slot || !slots[slot]) {
            return {
                success: false,
                message: "Choose a save slot before auto-saving."
            };
        }

        return this.saveSlot(slot, data, metadata, true);
    }

    // Export a selected save as JSON text.
    exportSlot(slotId) {
        const save = this.getAllSlots()[Number(slotId)];

        if (!save) {
            return {
                success: false,
                message: "Save not found."
            };
        }

        return {
            success: true,
            fileName: `veylora-save-${slotId}.json`,
            data: JSON.stringify(save, null, 2)
        };
    }

    // Import JSON into an empty slot unless replacement is confirmed.
    importSlot(slotId, jsonData, overwrite = false) {
        const slot = Number(slotId);

        if (
            !Number.isInteger(slot) ||
            slot < 1 ||
            slot > this.maxSlots
        ) {
            return {
                success: false,
                message: "Invalid save slot."
            };
        }

        let imported;

        try {
            imported = JSON.parse(jsonData);
        } catch (error) {
            return {
                success: false,
                message: "Invalid save file."
            };
        }

        if (
            !imported ||
            imported.schemaVersion !== 2 ||
            !imported.data ||
            typeof imported.data !== "object" ||
            Array.isArray(imported.data)
        ) {
            return {
                success: false,
                message: "Unsupported or damaged save file."
            };
        }

        const slots = this.getAllSlots();

        if (slots[slot] && !overwrite) {
            return {
                success: false,
                message: "Slot occupied. Confirm replacement first."
            };
        }

        imported.slotId = slot;
        slots[slot] = imported;

        if (!this.writeSlots(slots)) {
            return {
                success: false,
                message: "Import failed."
            };
        }

        return {
            success: true,
            slotId: slot
        };
    }
}

window.SavingSystem = SavingSystem;
