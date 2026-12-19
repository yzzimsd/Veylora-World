/* =====================================
   VEYLORA WORLD
   REAL ESTATE SYSTEM
   Developer: @yzzimsd
===================================== */

const HousingSystem = {
  properties: [
    {
      id: "HOME001",
      name: "Small Studio",
      type: "Apartment",
      price: 850000,
      bedrooms: 1,
      bathrooms: 1,
      category: "Starter Property"
    },
    {
      id: "HOME002",
      name: "Modern Apartment",
      type: "Apartment",
      price: 1800000,
      bedrooms: 2,
      bathrooms: 1,
      category: "Apartment"
    },
    {
      id: "HOME003",
      name: "Family House",
      type: "House",
      price: 3500000,
      bedrooms: 3,
      bathrooms: 2,
      category: "Residential"
    },
    {
      id: "HOME004",
      name: "Luxury Villa",
      type: "Luxury House",
      price: 8500000,
      bedrooms: 4,
      bathrooms: 3,
      category: "Luxury"
    },
    {
      id: "HOME005",
      name: "Grand Mansion",
      type: "Mansion",
      price: 25000000,
      bedrooms: 6,
      bathrooms: 5,
      category: "Luxury"
    },
    {
      id: "HOME006",
      name: "Seaside Vacation Home",
      type: "Vacation House",
      price: 5500000,
      bedrooms: 3,
      bathrooms: 2,
      category: "Vacation Property"
    }
  ],

  ownedProperties: {},
  visitors: {},
  decorations: {},

  getProperties() {
    return this.properties;
  },

  findProperty(propertyId) {
    return this.properties.find(
      property => property.id === propertyId
    ) || null;
  },

  purchaseProperty(playerId, propertyId) {
    const property = this.findProperty(propertyId);

    if (!property || !playerId) return false;

    if (!window.BankSystem) {
      return {
        success: false,
        message: "Bank system is unavailable."
      };
    }

    const payment = window.BankSystem.pay(
      playerId,
      property.price,
      "Property purchase: " + property.name
    );

    if (!payment || payment.success !== true) {
      return {
        success: false,
        message: "Insufficient balance."
      };
    }

    const owned = {
      id: crypto.randomUUID(),
      propertyId,
      ownerId: playerId,
      name: property.name,
      type: property.type,
      price: property.price,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      purchasedAt: new Date().toISOString(),
      furniture: [],
      decorations: [],
      guests: []
    };

    if (!this.ownedProperties[playerId]) {
      this.ownedProperties[playerId] = [];
    }

    this.ownedProperties[playerId].push(owned);

    return {
      success: true,
      property: owned,
      remainingBalance: payment.remainingBalance
    };
  },

  getOwnedProperties(playerId) {
    return this.ownedProperties[playerId] || [];
  },

  getProperty(playerId, ownedPropertyId) {
    return this.getOwnedProperties(playerId).find(
      property => property.id === ownedPropertyId
    ) || null;
  },

  addFurniture(playerId, propertyId, furniture) {
    const property = this.getProperty(
      playerId,
      propertyId
    );

    if (!property || !furniture) return false;

    property.furniture.push({
      id: crypto.randomUUID(),
      ...furniture
    });

    return true;
  },

  removeFurniture(playerId, propertyId, furnitureId) {
    const property = this.getProperty(
      playerId,
      propertyId
    );

    if (!property) return false;

    property.furniture = property.furniture.filter(
      item => item.id !== furnitureId
    );

    return true;
  },

  addDecoration(playerId, propertyId, decoration) {
    const property = this.getProperty(
      playerId,
      propertyId
    );

    if (!property || !decoration) return false;

    property.decorations.push(decoration);

    return true;
  },

  inviteGuest(playerId, propertyId, guestId) {
    const property = this.getProperty(
      playerId,
      propertyId
    );

    if (!property || !guestId) return false;

    if (!property.guests.includes(guestId)) {
      property.guests.push(guestId);
    }

    return true;
  },

  removeGuest(playerId, propertyId, guestId) {
    const property = this.getProperty(
      playerId,
      propertyId
    );

    if (!property) return false;

    property.guests = property.guests.filter(
      id => id !== guestId
    );

    return true;
  },

  canVisit(playerId, propertyId, visitorId) {
    const property = this.getProperty(
      playerId,
      propertyId
    );

    if (!property) return false;

    return (
      property.ownerId === visitorId ||
      property.guests.includes(visitorId)
    );
  }
};

window.HousingSystem = HousingSystem;
