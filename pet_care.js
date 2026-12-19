class PetCareSystem {
    constructor() {
        this.pets = {};

        this.careActions = {
            feed: { hunger: 30, happiness: 5 },
            groom: { hygiene: 25, happiness: 10 },
            play: { happiness: 25, energy: -10 },
            cuddle: { happiness: 15, affection: 15 },
            rest: { energy: 30 }
        };
    }

    registerPet(petId, ownerId, name, species = "dog") {
        if (!petId || !ownerId || !name) {
            return { success: false, message: "Pet details are required." };
        }

        if (this.pets[petId]) {
            return { success: false, message: "Pet already registered." };
        }

        this.pets[petId] = {
            id: petId,
            ownerId,
            name,
            species,
            hunger: 80,
            hygiene: 80,
            happiness: 80,
            energy: 100,
            health: 100,
            affection: 50,
            lastCare: new Date().toISOString(),
            careHistory: []
        };

        return { success: true, pet: this.getPet(petId) };
    }

    getPet(petId) {
        const pet = this.pets[petId];
        return pet ? { ...pet, careHistory: [...pet.careHistory] } : null;
    }

    performCare(petId, ownerId, action) {
        const pet = this.pets[petId];
        const effects = this.careActions[action];

        if (!pet || pet.ownerId !== ownerId) {
            return { success: false, message: "Pet access denied." };
        }

        if (!effects) {
            return { success: false, message: "Unknown care action." };
        }

        if (action === "feed" && pet.hunger >= 100) {
            return { success: false, message: "Your pet is already full." };
        }

        if (action === "play" && pet.energy < 15) {
            return { success: false, message: "Your pet needs to rest first." };
        }

        Object.entries(effects).forEach(([stat, amount]) => {
            pet[stat] = Math.max(0, Math.min(100, pet[stat] + amount));
        });

        pet.lastCare = new Date().toISOString();

        pet.careHistory.push({
            action,
            timestamp: pet.lastCare
        });

        return {
            success: true,
            message: `${pet.name} enjoyed the ${action} activity!`,
            pet: this.getPet(petId)
        };
    }

    feed(petId, ownerId) {
        return this.performCare(petId, ownerId, "feed");
    }

    groom(petId, ownerId) {
        return this.performCare(petId, ownerId, "groom");
    }

    play(petId, ownerId) {
        return this.performCare(petId, ownerId, "play");
    }

    cuddle(petId, ownerId) {
        return this.performCare(petId, ownerId, "cuddle");
    }

    rest(petId, ownerId) {
        return this.performCare(petId, ownerId, "rest");
    }

    passTime(petId, hours = 1) {
        const pet = this.pets[petId];

        if (!pet || !Number.isFinite(hours) || hours < 0) {
            return { success: false, message: "Invalid pet or time." };
        }

        pet.hunger = Math.max(0, pet.hunger - hours * 4);
        pet.hygiene = Math.max(0, pet.hygiene - hours * 2);
        pet.happiness = Math.max(0, pet.happiness - hours);
        pet.energy = Math.max(0, pet.energy - hours * 3);

        if (pet.hunger < 20 || pet.hygiene < 15) {
            pet.health = Math.max(0, pet.health - hours);
        }

        return {
            success: true,
            pet: this.getPet(petId)
        };
    }

    getCareStatus(petId) {
        const pet = this.pets[petId];

        if (!pet) return null;

        const warnings = [];

        if (pet.hunger < 25) warnings.push("Needs food");
        if (pet.hygiene < 25) warnings.push("Needs grooming");
        if (pet.happiness < 25) warnings.push("Needs attention and play");
        if (pet.energy < 20) warnings.push("Needs rest");
        if (pet.health < 40) warnings.push("Needs a veterinarian checkup");

        return {
            petName: pet.name,
            health: pet.health,
            warnings,
            needsAttention: warnings.length > 0
        };
    }

    getOwnerPets(ownerId) {
        return Object.values(this.pets)
            .filter(pet => pet.ownerId === ownerId)
            .map(pet => this.getPet(pet.id));
    }

    removePet(petId, ownerId) {
        const pet = this.pets[petId];

        if (!pet || pet.ownerId !== ownerId) {
            return { success: false, message: "Pet access denied." };
        }

        delete this.pets[petId];

        return { success: true };
    }
}

window.PetCareSystem = PetCareSystem;
