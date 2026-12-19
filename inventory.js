/* =====================================
   VEYLORA WORLD
   INVENTORY SYSTEM
   Developer: @yzzimsd
===================================== */

const InventorySystem = {
  capacity: 30,
  items: [],
  equipped: {},

  categories: [
    "Food",
    "Drinks",
    "Clothing",
    "Accessories",
    "School Supplies",
    "Books",
    "Gifts",
    "Furniture",
    "Decorations",
    "Personal Items",
    "Other"
  ],

  addItem(data = {}) {
    if (!data.name) return false;

    const existing = this.items.find(
      item => item.id === data.id && item.id
    );

    if (existing && data.stackable !== false) {
      existing.quantity += data.quantity || 1;
      return true;
    }

    if (this.items.length >= this.capacity) {
      return false;
    }

    this.items.push({
      id: data.id || crypto.randomUUID(),
      name: data.name,
      category: data.category || "Other",
      quantity: data.quantity || 1,
      description: data.description || "",
      price: data.price || 0,
      stackable: data.stackable !== false,
      usable: data.usable === true,
      equipped: false
    });

    return true;
  },

  removeItem(itemId, amount = 1) {
    const item = this.items.find(
      item => item.id === itemId
    );

    if (!item || amount <= 0 || item.quantity < amount) {
      return false;
    }

    item.quantity -= amount;

    if (item.quantity === 0) {
      this.items = this.items.filter(
        item => item.id !== itemId
      );
    }

    return true;
  },

  getItems() {
    return [...this.items];
  },

  getByCategory(category) {
    return this.items.filter(
      item => item.category === category
    );
  },

  findItem(itemId) {
    return this.items.find(
      item => item.id === itemId
    ) || null;
  },

  useItem(itemId) {
    const item = this.findItem(itemId);

    if (!item || !item.usable) return false;

    return {
      success: true,
      item: item.name,
      message: item.name + " is ready to use."
    };
  },

  equipItem(itemId) {
    const item = this.findItem(itemId);

    if (!item) return false;

    const category = item.category;

    if (![
      "Clothing",
      "Accessories"
    ].includes(category)) {
      return false;
    }

    if (this.equipped[category]) {
      const previous = this.findItem(
        this.equipped[category]
      );

      if (previous) previous.equipped = false;
    }

    item.equipped = true;
    this.equipped[category] = itemId;

    return true;
  },

  unequipItem(itemId) {
    const item = this.findItem(itemId);

    if (!item || !item.equipped) return false;

    item.equipped = false;

    if (this.equipped[item.category] === itemId) {
      delete this.equipped[item.category];
    }

    return true;
  },

  dropItem(itemId, amount = 1) {
    return this.removeItem(itemId, amount);
  },

  giveItem(itemId, npcId, amount = 1) {
    const item = this.findItem(itemId);
    const npc = NPCSystem.findNPC(npcId);

    if (!item || !npc || item.quantity < amount) {
      return false;
    }

    const giftName = item.name;

    if (!this.removeItem(itemId, amount)) {
      return false;
    }

    NPCSystem.addMemory(
      npcId,
      "The player gave me " + giftName + "."
    );

    NPCSystem.changeRelationship(npcId, 3);

    return true;
  },

  sellItem(itemId, amount = 1) {
    const item = this.findItem(itemId);

    if (!item || item.quantity < amount) {
      return false;
    }

    const earnings = item.price * amount;

    if (!this.removeItem(itemId, amount)) {
      return false;
    }

    return earnings;
  },

  inspectItem(itemId) {
    const item = this.findItem(itemId);

    if (!item) return null;

    return {
      name: item.name,
      category: item.category,
      description: item.description,
      quantity: item.quantity,
      price: item.price
    };
  },

  getUsedSlots() {
    return this.items.length;
  },

  getFreeSlots() {
    return Math.max(0, this.capacity - this.items.length);
  },

  upgradeCapacity(amount = 10) {
    if (amount > 0) {
      this.capacity += amount;
    }
  },

  clearInventory() {
    this.items = [];
    this.equipped = {};
  }
};

window.InventorySystem = InventorySystem;
