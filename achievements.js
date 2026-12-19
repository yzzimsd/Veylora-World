/* =====================================
   VEYLORA WORLD
   ACHIEVEMENTS SYSTEM
   Developer: @yzzimsd
===================================== */

const AchievementsSystem = {
  achievements: [
    {
      id: "ACH001",
      name: "First Day",
      description: "Attend your first university day.",
      category: "University",
      points: 10
    },
    {
      id: "ACH002",
      name: "Bookworm",
      description: "Complete 10 study sessions.",
      category: "Education",
      points: 20
    },
    {
      id: "ACH003",
      name: "Campus Explorer",
      description: "Visit 10 different campus locations.",
      category: "Exploration",
      points: 20
    },
    {
      id: "ACH004",
      name: "First Friend",
      description: "Make your first friend.",
      category: "Social",
      points: 15
    },
    {
      id: "ACH005",
      name: "Social Butterfly",
      description: "Build 10 friendships.",
      category: "Social",
      points: 30
    },
    {
      id: "ACH006",
      name: "First Salary",
      description: "Receive your first salary.",
      category: "Career",
      points: 20
    },
    {
      id: "ACH007",
      name: "Business Owner",
      description: "Purchase your first business.",
      category: "Business",
      points: 40
    },
    {
      id: "ACH008",
      name: "First Home",
      description: "Purchase your first property.",
      category: "Housing",
      points: 40
    },
    {
      id: "ACH009",
      name: "First Car",
      description: "Purchase your first car.",
      category: "Vehicles",
      points: 30
    },
    {
      id: "ACH010",
      name: "City Explorer",
      description: "Visit all five city districts.",
      category: "Exploration",
      points: 35
    },
    {
      id: "ACH011",
      name: "Pet Parent",
      description: "Adopt your first pet.",
      category: "Lifestyle",
      points: 20
    },
    {
      id: "ACH012",
      name: "Master Chef",
      description: "Cook 20 meals.",
      category: "Lifestyle",
      points: 30
    },
    {
      id: "ACH013",
      name: "University Graduate",
      description: "Graduate from Veylora University.",
      category: "University",
      points: 100
    },
    {
      id: "ACH014",
      name: "First 100K Saved",
      description: "Save ₱100,000.",
      category: "Finance",
      points: 50
    },
    {
      id: "ACH015",
      name: "Popular Creator",
      description: "Reach 1,000 followers on Zyline.",
      category: "Social Media",
      points: 50
    }
  ],

  playerAchievements: {},

  getPlayerData(playerId) {
    if (!this.playerAchievements[playerId]) {
      this.playerAchievements[playerId] = {
        unlocked: [],
        points: 0,
        history: []
      };
    }

    return this.playerAchievements[playerId];
  },

  getAllAchievements() {
    return this.achievements;
  },

  unlock(playerId, achievementId) {
    const achievement = this.achievements.find(
      item => item.id === achievementId
    );

    if (!achievement || !playerId) {
      return {
        success: false,
        message: "Achievement not found."
      };
    }

    const player = this.getPlayerData(playerId);

    if (player.unlocked.includes(achievementId)) {
      return {
        success: false,
        message: "Achievement already unlocked."
      };
    }

    player.unlocked.push(achievementId);
    player.points += achievement.points;

    player.history.push({
      achievementId,
      name: achievement.name,
      points: achievement.points,
      unlockedAt: new Date().toISOString()
    });

    return {
      success: true,
      achievement,
      totalPoints: player.points
    };
  },

  getUnlocked(playerId) {
    const player = this.getPlayerData(playerId);

    return player.unlocked.map(id =>
      this.achievements.find(item => item.id === id)
    ).filter(Boolean);
  },

  getLocked(playerId) {
    const player = this.getPlayerData(playerId);

    return this.achievements.filter(
      item => !player.unlocked.includes(item.id)
    );
  },

  getPoints(playerId) {
    return this.getPlayerData(playerId).points;
  },

  getHistory(playerId) {
    return this.getPlayerData(playerId).history;
  },

  getCompletionPercentage(playerId) {
    const player = this.getPlayerData(playerId);

    if (this.achievements.length === 0) return 0;

    return Math.round(
      player.unlocked.length /
      this.achievements.length * 100
    );
  },

  reset() {
    this.playerAchievements = {};
  }
};

window.AchievementsSystem = AchievementsSystem;
