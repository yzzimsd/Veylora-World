/* =====================================
   VEYLORA WORLD
   PLAYER NEEDS SYSTEM
   Developer: @yzzimsd
===================================== */

const NeedsSystem = {
  values: {
    hunger: 100,
    energy: 100,
    hygiene: 100,
    bladder: 100,
    fun: 100,
    happiness: 100,
    health: 100,
    strength: 10,
    creativity: 10,
    social: 10,
    iq: 10
  },

  limits: {
    minimum: 0,
    maximum: 100
  },

  change(need, amount) {
    if (!(need in this.values)) return false;

    this.values[need] = Math.max(
      this.limits.minimum,
      Math.min(
        this.limits.maximum,
        this.values[need] + amount
      )
    );

    return this.values[need];
  },

  increase(need, amount = 5) {
    return this.change(need, Math.abs(amount));
  },

  decrease(need, amount = 5) {
    return this.change(need, -Math.abs(amount));
  },

  eat() {
    this.increase("hunger", 30);
    this.increase("happiness", 3);
  },

  drink() {
    this.increase("hunger", 5);
    this.decrease("bladder", 15);
  },

  sleep(hours = 8) {
    this.increase("energy", hours * 10);
    this.increase("health", 2);
  },

  shower() {
    this.increase("hygiene", 60);
    this.increase("happiness", 2);
  },

  useBathroom() {
    this.values.bladder = 100;
  },

  haveFun(amount = 15) {
    this.increase("fun", amount);
    this.increase("happiness", 3);
  },

  socialize(amount = 10) {
    this.increase("social", amount);
    this.increase("happiness", 2);
  },

  study(amount = 5) {
    this.increase("iq", amount);
    this.decrease("energy", 5);
  },

  exercise(amount = 5) {
    this.increase("strength", amount);
    this.decrease("energy", 10);
  },

  create(amount = 5) {
    this.increase("creativity", amount);
    this.increase("fun", 2);
  },

  passTime(minutes = 15) {
    if (minutes <= 0) return;

    const factor = minutes / 60;

    this.decrease("hunger", 4 * factor);
    this.decrease("energy", 3 * factor);
    this.decrease("hygiene", 2 * factor);
    this.decrease("bladder", 4 * factor);
    this.decrease("fun", 2 * factor);

    if (
      this.values.hunger < 15 ||
      this.values.energy < 10
    ) {
      this.decrease("happiness", 2 * factor);
    }
  },

  getStatus() {
    return { ...this.values };
  },

  getWarnings() {
    return Object.entries(this.values)
      .filter(([key, value]) =>
        [
          "hunger",
          "energy",
          "hygiene",
          "bladder",
          "fun",
          "happiness",
          "health"
        ].includes(key) && value <= 20
      )
      .map(([key]) => key);
  },

  reset() {
    this.values = {
      hunger: 100,
      energy: 100,
      hygiene: 100,
      bladder: 100,
      fun: 100,
      happiness: 100,
      health: 100,
      strength: 10,
      creativity: 10,
      social: 10,
      iq: 10
    };
  }
};

window.NeedsSystem = NeedsSystem;
