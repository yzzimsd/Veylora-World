/* =====================================
   VEYLORA WORLD
   GAME SAVE SYSTEM
   Developer: @yzzimsd
===================================== */

const SavingSystem = {
  saveKey: "veylora_world_save_v1",

  collectGameData() {
    const systems = [
      "CharacterSystem",
      "NPCSystem",
      "RelationshipSystem",
      "InventorySystem",
      "NeedsSystem",
      "TimeSystem",
      "UniversitySystem",
      "DormitorySystem",
      "BankSystem",
      "PhoneSystem",
      "ZylineSystem",
      "HousingSystem",
      "FamilySystem",
      "VehicleSystem",
      "PetSystem",
      "AchievementRewardsSystem",
      "QuestSystem",
      "HonorsSystem",
      "CalendarSystem",
      "BusinessSystem",
      "HobbiesSystem",
      "AchievementsSystem"
    ];

    const data = {};

    for (const name of systems) {
      const system = window[name];

      if (system) {
        data[name] = {};

        for (const key of Object.keys(system)) {
          const value = system[key];

          if (
            typeof value !== "function" &&
            typeof value !== "undefined"
          ) {
            try {
              data[name][key] = JSON.parse(
                JSON.stringify(value)
              );
            } catch (error) {
              console.warn("Could not save:", name, key);
            }
          }
        }
      }
    }

    return {
      game: "VEYLORA WORLD",
      version: 1,
      savedAt: new Date().toISOString(),
      systems: data
    };
  },

  saveGame() {
    try {
      const saveData = this.collectGameData();

      localStorage.setItem(
        this.saveKey,
        JSON.stringify(saveData)
      );

      return {
        success: true,
        savedAt: saveData.savedAt
      };
    } catch (error) {
      console.error("Save failed:", error);

      return {
        success: false,
        message: "Unable to save game progress."
      };
    }
  },

  loadGame() {
    try {
      const rawData = localStorage.getItem(this.saveKey);

      if (!rawData) {
        return {
          success: false,
          message: "No saved game found."
        };
      }

      const saveData = JSON.parse(rawData);

      if (
        saveData.game !== "VEYLORA WORLD" ||
        !saveData.systems
      ) {
        return {
          success: false,
          message: "Invalid save file."
        };
      }

      for (const name of Object.keys(saveData.systems)) {
        const system = window[name];

        if (!system) continue;

        Object.assign(
          system,
          saveData.systems[name]
        );
      }

      return {
        success: true,
        savedAt: saveData.savedAt
      };
    } catch (error) {
      console.error("Load failed:", error);

      return {
        success: false,
        message: "Unable to load saved progress."
      };
    }
  },

  deleteSave() {
    localStorage.removeItem(this.saveKey);

    return {
      success: true,
      message: "Local save deleted."
    };
  },

  exportBackup() {
    const saveData = this.collectGameData();

    return JSON.stringify(saveData, null, 2);
  },

  getSaveInfo() {
    try {
      const rawData = localStorage.getItem(this.saveKey);

      if (!rawData) return null;

      const saveData = JSON.parse(rawData);

      return {
        game: saveData.game,
        version: saveData.version,
        savedAt: saveData.savedAt
      };
    } catch (error) {
      return null;
    }
  }
};

window.SavingSystem = SavingSystem;
