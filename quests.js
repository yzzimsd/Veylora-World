/* =====================================
   VEYLORA WORLD
   QUEST & MISSION SYSTEM
   Developer: @yzzimsd
===================================== */

const QuestSystem = {
  quests: [
    {
      id: "main_001",
      title: "A New Beginning",
      description: "Arrive at Veylora University and begin your journey.",
      type: "Main Story",
      objectives: [
        "Explore the university entrance",
        "Meet your senior guide",
        "Visit the student office",
        "Find your dormitory"
      ],
      rewards: { points: 100, money: 500 },
      repeatable: false
    },
    {
      id: "uni_001",
      title: "First Day of Classes",
      description: "Attend your first university class.",
      type: "University",
      objectives: [
        "Check your class schedule",
        "Find your classroom",
        "Attend the lesson"
      ],
      rewards: { points: 50, money: 100 },
      repeatable: false
    },
    {
      id: "social_001",
      title: "Make a New Friend",
      description: "Meet someone and build a friendship.",
      type: "Social",
      objectives: [
        "Introduce yourself to an NPC",
        "Have a conversation",
        "Improve your relationship"
      ],
      rewards: { points: 50, money: 0 },
      repeatable: false
    },
    {
      id: "explore_001",
      title: "City Explorer",
      description: "Discover new places around Veylora.",
      type: "Exploration",
      objectives: [
        "Visit the University District",
        "Visit the Commercial District",
        "Visit the Coastal District"
      ],
      rewards: { points: 75, money: 200 },
      repeatable: false
    },
    {
      id: "career_001",
      title: "First Paycheck",
      description: "Experience your first day of paid work.",
      type: "Career",
      objectives: [
        "Find a part-time job",
        "Apply for a position",
        "Complete your first shift"
      ],
      rewards: { points: 100, money: 300 },
      repeatable: false
    }
  ],

  playerProgress: {},

  getProgress(playerId) {
    if (!this.playerProgress[playerId]) {
      this.playerProgress[playerId] = {};
    }

    return this.playerProgress[playerId];
  },

  getAvailableQuests(playerId) {
    const progress = this.getProgress(playerId);

    return this.quests.filter(quest => {
      const state = progress[quest.id];

      return !state || (
        quest.repeatable && state.completed
      );
    });
  },

  startQuest(playerId, questId) {
    const quest = this.quests.find(
      item => item.id === questId
    );

    if (!quest) return false;

    const progress = this.getProgress(playerId);

    if (
      progress[questId] &&
      !quest.repeatable
    ) {
      return false;
    }

    progress[questId] = {
      completed: false,
      objectives: quest.objectives.map(() => false),
      startedAt: new Date().toISOString()
    };

    return true;
  },

  completeObjective(playerId, questId, objectiveIndex) {
    const progress = this.getProgress(playerId);
    const state = progress[questId];

    if (
      !state ||
      state.completed ||
      !Number.isInteger(objectiveIndex) ||
      objectiveIndex < 0 ||
      objectiveIndex >= state.objectives.length
    ) {
      return false;
    }

    state.objectives[objectiveIndex] = true;

    return true;
  },

  getQuestStatus(playerId, questId) {
    const progress = this.getProgress(playerId);

    return progress[questId] || null;
  },

  isReadyToComplete(playerId, questId) {
    const state = this.getQuestStatus(playerId, questId);

    return Boolean(
      state &&
      !state.completed &&
      state.objectives.length > 0 &&
      state.objectives.every(Boolean)
    );
  },

  claimReward(playerId, questId) {
    const quest = this.quests.find(
      item => item.id === questId
    );

    const state = this.getQuestStatus(playerId, questId);

    if (
      !quest ||
      !state ||
      state.completed ||
      !this.isReadyToComplete(playerId, questId)
    ) {
      return {
        success: false,
        message: "Quest is not ready to complete."
      };
    }

    state.completed = true;
    state.completedAt = new Date().toISOString();

    return {
      success: true,
      rewards: { ...quest.rewards },
      message: "Quest completed!"
    };
  },

  getCompletedQuests(playerId) {
    const progress = this.getProgress(playerId);

    return this.quests.filter(
      quest => progress[quest.id]?.completed
    );
  },

  addQuest(quest) {
    if (
      !quest ||
      !quest.id ||
      !quest.title ||
      !Array.isArray(quest.objectives)
    ) {
      return false;
    }

    if (this.quests.some(item => item.id === quest.id)) {
      return false;
    }

    this.quests.push({
      ...quest,
      objectives: [...quest.objectives],
      rewards: { ...(quest.rewards || {}) },
      repeatable: Boolean(quest.repeatable)
    });

    return true;
  }
};

window.QuestSystem = QuestSystem;
