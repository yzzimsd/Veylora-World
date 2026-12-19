/* =====================================
   VEYLORA WORLD
   FAMILY SYSTEM
   Developer: @yzzimsd
===================================== */

const FamilySystem = {
  members: [
    {
      id: "FAMILY_MOM",
      name: "Mom",
      role: "Mother",
      personality: "Caring",
      relationship: 100,
      mood: "Happy",
      phone: "Mom"
    },
    {
      id: "FAMILY_DAD",
      name: "Dad",
      role: "Father",
      personality: "Responsible",
      relationship: 100,
      mood: "Calm",
      phone: "Dad"
    },
    {
      id: "FAMILY_SISTER",
      name: "Sofia",
      role: "Sister",
      personality: "Playful",
      relationship: 90,
      mood: "Happy",
      phone: "Sofia"
    },
    {
      id: "FAMILY_BROTHER",
      name: "Lucas",
      role: "Brother",
      personality: "Funny",
      relationship: 90,
      mood: "Happy",
      phone: "Lucas"
    }
  ],

  messages: [],
  calls: [],
  visits: [],

  getFamily() {
    return this.members;
  },

  getMember(memberId) {
    return this.members.find(
      member => member.id === memberId
    ) || null;
  },

  sendMessage(memberId, message) {
    const member = this.getMember(memberId);

    if (!member || !message || !message.trim()) {
      return false;
    }

    const record = {
      id: crypto.randomUUID(),
      memberId,
      sender: "Player",
      message: message.trim(),
      date: new Date().toISOString()
    };

    this.messages.push(record);

    return {
      success: true,
      message: record
    };
  },

  receiveMessage(memberId, message) {
    const member = this.getMember(memberId);

    if (!member || !message) return false;

    const record = {
      id: crypto.randomUUID(),
      memberId,
      sender: member.name,
      message,
      date: new Date().toISOString()
    };

    this.messages.push(record);

    return record;
  },

  getMessages(memberId) {
    return this.messages.filter(
      message => message.memberId === memberId
    );
  },

  makeCall(memberId) {
    const member = this.getMember(memberId);

    if (!member) return false;

    const call = {
      id: crypto.randomUUID(),
      memberId,
      memberName: member.name,
      date: new Date().toISOString(),
      status: "Completed"
    };

    this.calls.push(call);

    return call;
  },

  getCallHistory() {
    return this.calls;
  },

  changeRelationship(memberId, amount) {
    const member = this.getMember(memberId);

    if (!member) return false;

    member.relationship = Math.max(
      0,
      Math.min(100, member.relationship + amount)
    );

    return member.relationship;
  },

  requestAllowance(playerId, amount) {
    if (!window.BankSystem || amount <= 0) {
      return {
        success: false,
        message: "Request unavailable."
      };
    }

    const allowedAmount = Math.min(amount, 5000);

    const result = window.BankSystem.receiveIncome(
      playerId,
      allowedAmount,
      "Family allowance"
    );

    if (!result || result.success !== true) {
      return {
        success: false,
        message: "Allowance could not be transferred."
      };
    }

    return {
      success: true,
      amount: allowedAmount,
      message: "Your family sent you an allowance."
    };
  },

  recordVisit(memberId, location) {
    const member = this.getMember(memberId);

    if (!member) return false;

    const visit = {
      id: crypto.randomUUID(),
      memberId,
      memberName: member.name,
      location,
      date: new Date().toISOString()
    };

    this.visits.push(visit);

    return visit;
  },

  getVisitHistory() {
    return this.visits;
  },

  reset() {
    this.messages = [];
    this.calls = [];
    this.visits = [];
  }
};

window.FamilySystem = FamilySystem;
