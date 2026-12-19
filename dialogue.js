/* =====================================
   VEYLORA WORLD
   NPC DIALOGUE SYSTEM
   Developer: @yzzimsd
===================================== */

const DialogueSystem = {
  currentNPC: null,
  history: [],

  dialogueOptions: [
    {
      id: "greet",
      label: "Say hello",
      responses: [
        "Hey! Nice to see you.",
        "Hello! How are you?",
        "Oh, hi! What's up?"
      ],
      relationshipChange: 2
    },
    {
      id: "introduce",
      label: "Introduce yourself",
      responses: [
        "Nice to meet you! I'm glad we met.",
        "Oh, you're new here? Welcome!",
        "That's nice! I hope we can be friends."
      ],
      relationshipChange: 4
    },
    {
      id: "compliment",
      label: "Give a compliment",
      responses: [
        "Aww, thank you!",
        "That's so sweet of you!",
        "Really? That made my day!"
      ],
      relationshipChange: 5
    },
    {
      id: "invite",
      label: "Invite to hang out",
      responses: [
        "Sure! Where do you want to go?",
        "Maybe! Let me check my schedule.",
        "I'd love to, but perhaps another time."
      ],
      relationshipChange: 2
    },
    {
      id: "tease",
      label: "Tease",
      responses: [
        "Hey! Don't make fun of me!",
        "You're really annoying sometimes!",
        "Haha, you're unbelievable."
      ],
      relationshipChange: -3
    },
    {
      id: "argue",
      label: "Argue",
      responses: [
        "You don't have to be rude.",
        "I disagree with you.",
        "Let's stop this conversation."
      ],
      relationshipChange: -8
    },
    {
      id: "apologize",
      label: "Apologize",
      responses: [
        "It's okay. Let's move on.",
        "Thank you for apologizing.",
        "I'm still upset, but I appreciate it."
      ],
      relationshipChange: 5
    },
    {
      id: "goodbye",
      label: "Say goodbye",
      responses: [
        "See you around!",
        "Take care!",
        "Bye! Have a nice day!"
      ],
      relationshipChange: 0
    }
  ],

  start(npcId) {
    const npc = NPCSystem.findNPC(npcId);

    if (!npc) return null;

    this.currentNPC = npc;

    return {
      npcName: npc.name,
      profession: npc.profession,
      personality: npc.personality,
      greeting: this.getGreeting(npc)
    };
  },

  getGreeting(npc) {
    const greetings = {
      Friendly: "Hey! It's nice to meet you!",
      Shy: "Oh... hello.",
      Confident: "Hello! What brings you here?",
      Funny: "Well, look who decided to visit!",
      Quiet: "Hi.",
      Energetic: "Heyyy! How's your day going?",
      Serious: "Hello. Is there something you need?",
      Kind: "Hello! I hope you're having a lovely day.",
      Competitive: "Hey! Ready for a challenge?"
    };

    return greetings[npc.personality] || "Hello!";
  },

  getOptions() {
    return this.dialogueOptions.map(option => ({
      id: option.id,
      label: option.label
    }));
  },

  choose(optionId) {
    if (!this.currentNPC) return null;

    const option = this.dialogueOptions.find(
      item => item.id === optionId
    );

    if (!option) return null;

    const response = option.responses[
      Math.floor(Math.random() * option.responses.length)
    ];

    NPCSystem.changeRelationship(
      this.currentNPC.id,
      option.relationshipChange
    );

    const conversation = {
      npcId: this.currentNPC.id,
      npcName: this.currentNPC.name,
      playerChoice: option.label,
      npcResponse: response,
      date: new Date().toISOString()
    };

    this.history.push(conversation);

    NPCSystem.addMemory(
      this.currentNPC.id,
      "The player said: " + option.label
    );

    if (option.id === "goodbye") {
      this.end();
    }

    return conversation;
  },

  end() {
    this.currentNPC = null;
  },

  getHistory() {
    return [...this.history];
  }
};

window.DialogueSystem = DialogueSystem;
