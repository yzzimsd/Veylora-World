/* =====================================
   VEYLORA WORLD
   NPC SYSTEM
   Developer: @yzzimsd
===================================== */

const NPCSystem = {
  characters: [],

  professions: [
    "Student",
    "Teacher",
    "Shopkeeper",
    "Cashier",
    "Barista",
    "Doctor",
    "Nurse",
    "Police Officer",
    "Office Worker",
    "Delivery Rider",
    "Resident",
    "Tourist"
  ],

  personalities: [
    "Friendly",
    "Shy",
    "Confident",
    "Funny",
    "Quiet",
    "Energetic",
    "Serious",
    "Kind",
    "Competitive"
  ],

  createNPC(data = {}) {
    const npc = {
      id: crypto.randomUUID(),

      name: data.name || "Unknown Resident",
      age: data.age || 20,
      gender: data.gender || "female",

      profession: data.profession || "Student",
      personality: data.personality || "Friendly",

      relationship: "Stranger",
      relationshipPoints: 0,

      mood: "Neutral",
      location: data.location || "University",

      isFollowing: false,
      isAvailable: true,

      memories: [],
      friends: [],
      enemies: [],

      schedule: data.schedule || [],

      appearance: {
        hairColor: data.hairColor || "#382638",
        eyeColor: data.eyeColor || "#654b80",
        outfit: data.outfit || "Casual"
      }
    };

    this.characters.push(npc);

    return npc;
  },

  createPopulation(amount = 10) {
    const names = [
      "Aiko",
      "Mika",
      "Hana",
      "Yuna",
      "Sofia",
      "Ren",
      "Kai",
      "Haruto",
      "Lucas",
      "Ethan",
      "Mia",
      "Daniel"
    ];

    for (let i = 0; i < amount; i++) {
      this.createNPC({
        name: names[i % names.length],
        profession: this.professions[
          i % this.professions.length
        ],
        personality: this.personalities[
          i % this.personalities.length
        ]
      });
    }
  },

  findNPC(id) {
    return this.characters.find(npc => npc.id === id);
  },

  findByName(name) {
    return this.characters.filter(
      npc => npc.name.toLowerCase() === name.toLowerCase()
    );
  },

  addMemory(id, memory) {
    const npc = this.findNPC(id);
    if (!npc) return;

    npc.memories.push({
      description: memory,
      date: new Date().toISOString()
    });
  },

  changeRelationship(id, amount) {
    const npc = this.findNPC(id);
    if (!npc) return;

    npc.relationshipPoints += amount;

    const points = npc.relationshipPoints;

    if (points >= 80) {
      npc.relationship = "Close Friend";
    } else if (points >= 40) {
      npc.relationship = "Friend";
    } else if (points >= 10) {
      npc.relationship = "Acquaintance";
    } else if (points <= -30) {
      npc.relationship = "Rival";
    } else {
      npc.relationship = "Stranger";
    }
  },

  addFriend(id, friendId) {
    const npc = this.findNPC(id);
    const friend = this.findNPC(friendId);

    if (!npc || !friend || id === friendId) return;

    if (!npc.friends.includes(friendId)) {
      npc.friends.push(friendId);
    }
  },

  addEnemy(id, enemyId) {
    const npc = this.findNPC(id);
    const enemy = this.findNPC(enemyId);

    if (!npc || !enemy || id === enemyId) return;

    if (!npc.enemies.includes(enemyId)) {
      npc.enemies.push(enemyId);
    }

    npc.mood = "Upset";
  },

  setLocation(id, location) {
    const npc = this.findNPC(id);
    if (!npc) return;

    npc.location = location;
  },

  setMood(id, mood) {
    const npc = this.findNPC(id);
    if (!npc) return;

    npc.mood = mood;
  },

  getPopulation() {
    return this.characters.length;
  },

  getNPCsAt(location) {
    return this.characters.filter(
      npc => npc.location === location
    );
  },

  clearPopulation() {
    this.characters = [];
  }
};

window.NPCSystem = NPCSystem;
