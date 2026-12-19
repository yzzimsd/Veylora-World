/* =====================================
   VEYLORA WORLD
   PHYSICAL EDUCATION SYSTEM
   Developer: @yzzimsd
===================================== */

const PESystem = {
  activities: [
    {
      id: "swimming",
      name: "Swimming",
      levels: ["Beginner", "Advanced"],
      skills: ["Floating", "Breathing", "Swimming", "Endurance"]
    },
    {
      id: "basketball",
      name: "Basketball",
      levels: ["Beginner", "Advanced"],
      skills: ["Dribbling", "Passing", "Shooting", "Teamwork"]
    },
    {
      id: "volleyball",
      name: "Volleyball",
      levels: ["Beginner", "Advanced"],
      skills: ["Serving", "Setting", "Passing", "Teamwork"]
    },
    {
      id: "badminton",
      name: "Badminton",
      levels: ["Beginner", "Advanced"],
      skills: ["Serving", "Footwork", "Rallies", "Coordination"]
    },
    {
      id: "tennis",
      name: "Tennis",
      levels: ["Beginner", "Advanced"],
      skills: ["Serving", "Forehand", "Backhand", "Footwork"]
    },
    {
      id: "track",
      name: "Track and Field",
      levels: ["Beginner", "Advanced"],
      skills: ["Running", "Jumping", "Coordination", "Endurance"]
    },
    {
      id: "fitness",
      name: "Fitness",
      levels: ["Beginner", "Advanced"],
      skills: ["Flexibility", "Balance", "Strength", "Endurance"]
    },
    {
      id: "dance",
      name: "Dance and Aerobics",
      levels: ["Beginner", "Advanced"],
      skills: ["Rhythm", "Coordination", "Movement", "Performance"]
    }
  ],

  records: [],
  currentActivity: null,

  start(activityId, level = "Beginner") {
    const activity = this.activities.find(
      item => item.id === activityId
    );

    if (!activity || !activity.levels.includes(level)) {
      return false;
    }

    this.currentActivity = {
      id: activity.id,
      name: activity.name,
      level,
      startedAt: new Date().toISOString(),
      completed: false
    };

    return this.currentActivity;
  },

  complete(skillScores = []) {
    if (!this.currentActivity) return false;

    const total = skillScores.reduce(
      (sum, score) => sum + score,
      0
    );

    const average = skillScores.length
      ? total / skillScores.length
      : 0;

    const record = {
      ...this.currentActivity,
      completed: true,
      skillScores: [...skillScores],
      averageScore: Number(average.toFixed(2)),
      completedAt: new Date().toISOString()
    };

    this.records.push(record);
    this.currentActivity = null;

    return record;
  },

  getActivity(activityId) {
    return this.activities.find(
      item => item.id === activityId
    ) || null;
  },

  getRecords() {
    return [...this.records];
  },

  getAveragePerformance() {
    if (!this.records.length) return null;

    const total = this.records.reduce(
      (sum, record) => sum + record.averageScore,
      0
    );

    return Number(
      (total / this.records.length).toFixed(2)
    );
  },

  cancel() {
    this.currentActivity = null;
  },

  reset() {
    this.records = [];
    this.currentActivity = null;
  }
};

window.PESystem = PESystem;
