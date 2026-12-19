/* =====================================
   VEYLORA WORLD
   NPC DAILY ROUTINES
   Developer: @yzzimsd
===================================== */

const NPCRoutinesSystem = {
  routines: {
    Student: [
      { time: "07:00", activity: "Prepare for university", location: "Dormitory" },
      { time: "08:00", activity: "Attend class", location: "University" },
      { time: "12:00", activity: "Have lunch", location: "Cafeteria" },
      { time: "13:00", activity: "Attend class", location: "University" },
      { time: "16:00", activity: "Study or socialize", location: "Campus" },
      { time: "18:00", activity: "Return to dormitory", location: "Dormitory" },
      { time: "20:00", activity: "Free time", location: "Dormitory" },
      { time: "23:00", activity: "Sleep", location: "Dormitory" }
    ],

    Teacher: [
      { time: "06:30", activity: "Prepare for work", location: "Home" },
      { time: "08:00", activity: "Teach classes", location: "University" },
      { time: "12:00", activity: "Lunch break", location: "Faculty Room" },
      { time: "13:00", activity: "Teach classes", location: "University" },
      { time: "17:00", activity: "Finish work", location: "Home" },
      { time: "22:00", activity: "Sleep", location: "Home" }
    ],

    Employee: [
      { time: "07:00", activity: "Prepare for work", location: "Home" },
      { time: "09:00", activity: "Start work", location: "Workplace" },
      { time: "12:00", activity: "Lunch break", location: "Restaurant" },
      { time: "13:00", activity: "Continue working", location: "Workplace" },
      { time: "18:00", activity: "Finish work", location: "Home" },
      { time: "22:00", activity: "Sleep", location: "Home" }
    ],

    Shopkeeper: [
      { time: "08:00", activity: "Prepare shop", location: "Shop" },
      { time: "09:00", activity: "Open shop", location: "Shop" },
      { time: "12:00", activity: "Lunch break", location: "Restaurant" },
      { time: "13:00", activity: "Serve customers", location: "Shop" },
      { time: "20:00", activity: "Close shop", location: "Home" },
      { time: "22:00", activity: "Sleep", location: "Home" }
    ],

    Child: [
      { time: "07:00", activity: "Have breakfast", location: "Home" },
      { time: "08:00", activity: "Attend school", location: "School" },
      { time: "15:00", activity: "Play", location: "Park" },
      { time: "18:00", activity: "Spend time with family", location: "Home" },
      { time: "21:00", activity: "Sleep", location: "Home" }
    ],

    Retired: [
      { time: "07:00", activity: "Morning walk", location: "Park" },
      { time: "09:00", activity: "Visit local shops", location: "Commercial District" },
      { time: "12:00", activity: "Have lunch", location: "Home" },
      { time: "16:00", activity: "Socialize", location: "Community Center" },
      { time: "21:00", activity: "Sleep", location: "Home" }
    ]
  },

  getRoutine(profession) {
    return this.routines[profession] || [
      { time: "08:00", activity: "Free time", location: "City" },
      { time: "12:00", activity: "Have lunch", location: "Restaurant" },
      { time: "18:00", activity: "Return home", location: "Home" },
      { time: "22:00", activity: "Sleep", location: "Home" }
    ];
  },

  getCurrentActivity(profession, currentTime) {
    const routine = this.getRoutine(profession);

    const currentMinutes = this.toMinutes(currentTime);

    let activity = routine[0];

    for (const item of routine) {
      if (this.toMinutes(item.time) <= currentMinutes) {
        activity = item;
      }
    }

    return activity;
  },

  toMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);

    return hours * 60 + minutes;
  },

  assignRoutine(npcId, profession) {
    const routine = this.getRoutine(profession);

    if (window.NPCSystem) {
      const npc = window.NPCSystem.findNPC(npcId);

      if (!npc) return false;

      npc.routine = routine;
      return true;
    }

    return false;
  },

  getNextActivity(profession, currentTime) {
    const routine = this.getRoutine(profession);
    const currentMinutes = this.toMinutes(currentTime);

    return routine.find(
      item => this.toMinutes(item.time) > currentMinutes
    ) || routine[0];
  }
};

window.NPCRoutinesSystem = NPCRoutinesSystem;
