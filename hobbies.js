/* =====================================
   VEYLORA WORLD
   HOBBIES SYSTEM
   Developer: @yzzimsd
===================================== */

const HobbiesSystem = {
  hobbies: [
    { id: "H001", name: "Drawing", skill: "Creativity" },
    { id: "H002", name: "Painting", skill: "Creativity" },
    { id: "H003", name: "Photography", skill: "Photography" },
    { id: "H004", name: "Singing", skill: "Music" },
    { id: "H005", name: "Playing Guitar", skill: "Music" },
    { id: "H006", name: "Dancing", skill: "Dance" },
    { id: "H007", name: "Reading", skill: "Knowledge" },
    { id: "H008", name: "Writing", skill: "Creativity" },
    { id: "H009", name: "Gardening", skill: "Gardening" },
    { id: "H010", name: "Fishing", skill: "Fishing" },
    { id: "H011", name: "Gaming", skill: "Gaming" },
    { id: "H012", name: "Collecting", skill: "Collection" },
    { id: "H013", name: "Cooking", skill: "Cooking" },
    { id: "H014", name: "Swimming", skill: "Swimming" },
    { id: "H015", name: "Cycling", skill: "Cycling" }
  ],

  playerProgress: {},

  getHobbies() {
    return this.hobbies;
  },

  getProgress(playerId) {
    if (!this.playerProgress[playerId]) {
      this.playerProgress[playerId] = {};
    }

    return this.playerProgress[playerId];
  },

  startActivity(playerId, hobbyId) {
    const hobby = this.hobbies.find(
      item => item.id === hobbyId
    );

    if (!hobby || !playerId) {
      return {
        success: false,
        message: "Invalid hobby."
      };
    }

    const progress = this.getProgress(playerId);

    if (!progress[hobbyId]) {
      progress[hobbyId] = {
        hobby: hobby.name,
        skill: hobby.skill,
        experience: 0,
        level: 1,
        sessions: 0
      };
    }

    const activity = {
      id: crypto.randomUUID(),
      hobbyId,
      playerId,
      startedAt: new Date().toISOString(),
      status: "In Progress"
    };

    return {
      success: true,
      activity
    };
  },

  completeActivity(playerId, hobbyId, minutes = 30) {
    const hobby = this.hobbies.find(
      item => item.id === hobbyId
    );

    if (!hobby || !playerId || minutes <= 0) {
      return false;
    }

    const progress = this.getProgress(playerId);

    if (!progress[hobbyId]) {
      progress[hobbyId] = {
        hobby: hobby.name,
        skill: hobby.skill,
        experience: 0,
        level: 1,
        sessions: 0
      };
    }

    const record = progress[hobbyId];

    record.experience += Math.floor(minutes / 5);
    record.sessions += 1;

    const requiredXP = record.level * 50;

    if (record.experience >= requiredXP) {
      record.experience -= requiredXP;
      record.level += 1;
    }

    if (window.NeedsSystem) {
      window.NeedsSystem.haveFun(
        Math.min(20, Math.floor(minutes / 5))
      );
    }

    return {
      success: true,
      hobby: hobby.name,
      level: record.level,
      experience: record.experience
    };
  },

  getHobbyProgress(playerId, hobbyId) {
    return this.getProgress(playerId)[hobbyId] || null;
  },

  getAllProgress(playerId) {
    return this.getProgress(playerId);
  },

  reset() {
    this.playerProgress = {};
  }
};

window.HobbiesSystem = HobbiesSystem;
