/* =====================================
   VEYLORA WORLD
   PET SYSTEM
   Developer: @yzzimsd
===================================== */

const PetSystem = {
  availablePets: [
    {
      id: "PET001",
      species: "Dog",
      breed: "Golden Retriever",
      price: 5000
    },
    {
      id: "PET002",
      species: "Dog",
      breed: "Shiba Inu",
      price: 6500
    },
    {
      id: "PET003",
      species: "Cat",
      breed: "Persian",
      price: 4500
    },
    {
      id: "PET004",
      species: "Cat",
      breed: "British Shorthair",
      price: 5500
    },
    {
      id: "PET005",
      species: "Rabbit",
      breed: "Holland Lop",
      price: 2500
    },
    {
      id: "PET006",
      species: "Bird",
      breed: "Cockatiel",
      price: 1800
    },
    {
      id: "PET007",
      species: "Hamster",
      breed: "Syrian Hamster",
      price: 1200
    }
  ],

  playerPets: {},

  getAvailablePets() {
    return this.availablePets;
  },

  adoptPet(playerId, petId, petName) {
    const pet = this.availablePets.find(
      item => item.id === petId
    );

    if (!pet || !playerId || !petName || !petName.trim()) {
      return {
        success: false,
        message: "Invalid pet information."
      };
    }

    if (!window.BankSystem) {
      return {
        success: false,
        message: "MyBank is unavailable."
      };
    }

    const payment = window.BankSystem.pay(
      playerId,
      pet.price,
      "Pet adoption: " + pet.breed
    );

    if (!payment || payment.success !== true) {
      return {
        success: false,
        message: "Insufficient balance."
      };
    }

    const newPet = {
      id: crypto.randomUUID(),
      ownerId: playerId,
      name: petName.trim(),
      species: pet.species,
      breed: pet.breed,
      hunger: 100,
      happiness: 100,
      energy: 100,
      hygiene: 100,
      health: 100,
      relationship: 0,
      adoptedAt: new Date().toISOString(),
      accessories: [],
      toys: []
    };

    if (!this.playerPets[playerId]) {
      this.playerPets[playerId] = [];
    }

    this.playerPets[playerId].push(newPet);

    return {
      success: true,
      pet: newPet
    };
  },

  getPets(playerId) {
    return this.playerPets[playerId] || [];
  },

  getPet(playerId, petId) {
    return this.getPets(playerId).find(
      pet => pet.id === petId
    ) || null;
  },

  feedPet(playerId, petId) {
    const pet = this.getPet(playerId, petId);
    if (!pet) return false;

    pet.hunger = Math.min(100, pet.hunger + 30);
    pet.happiness = Math.min(100, pet.happiness + 5);

    return true;
  },

  playWithPet(playerId, petId) {
    const pet = this.getPet(playerId, petId);
    if (!pet) return false;

    pet.happiness = Math.min(100, pet.happiness + 20);
    pet.energy = Math.max(0, pet.energy - 10);
    pet.relationship = Math.min(100, pet.relationship + 5);

    return true;
  },

  bathePet(playerId, petId) {
    const pet = this.getPet(playerId, petId);
    if (!pet) return false;

    pet.hygiene = 100;
    pet.happiness = Math.min(100, pet.happiness + 5);

    return true;
  },

  walkPet(playerId, petId) {
    const pet = this.getPet(playerId, petId);

    if (!pet || pet.species !== "Dog") {
      return false;
    }

    pet.happiness = Math.min(100, pet.happiness + 15);
    pet.energy = Math.max(0, pet.energy - 15);
    pet.relationship = Math.min(100, pet.relationship + 5);

    return true;
  },

  restPet(playerId, petId) {
    const pet = this.getPet(playerId, petId);
    if (!pet) return false;

    pet.energy = Math.min(100, pet.energy + 35);

    return true;
  },

  addAccessory(playerId, petId, accessory) {
    const pet = this.getPet(playerId, petId);
    if (!pet || !accessory) return false;

    pet.accessories.push(accessory);
    return true;
  },

  passTime(playerId, hours = 1) {
    this.getPets(playerId).forEach(pet => {
      pet.hunger = Math.max(0, pet.hunger - hours * 5);
      pet.happiness = Math.max(0, pet.happiness - hours * 2);
      pet.energy = Math.max(0, pet.energy - hours * 3);
      pet.hygiene = Math.max(0, pet.hygiene - hours * 2);

      if (
        pet.hunger < 20 ||
        pet.hygiene < 15 ||
        pet.energy < 10
      ) {
        pet.health = Math.max(0, pet.health - 2);
      }
    });
  },

  getPetStatus(playerId, petId) {
    const pet = this.getPet(playerId, petId);

    if (!pet) return null;

    return {
      name: pet.name,
      hunger: pet.hunger,
      happiness: pet.happiness,
      energy: pet.energy,
      hygiene: pet.hygiene,
      health: pet.health,
      relationship: pet.relationship
    };
  },

  reset() {
    this.playerPets = {};
  }
};

window.PetSystem = PetSystem;
