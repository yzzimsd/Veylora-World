class VehicleGarageSystem {
    constructor() {
        this.garages = {};
        this.defaultCapacity = 2;
    }

    createGarage(playerId, garageId, capacity = this.defaultCapacity) {
        if (!playerId || !garageId || !Number.isInteger(capacity) || capacity < 1) {
            return { success: false, message: "Invalid garage details." };
        }

        if (this.garages[garageId]) {
            return { success: false, message: "Garage already exists." };
        }

        this.garages[garageId] = {
            id: garageId,
            ownerId: playerId,
            capacity,
            vehicles: [],
            createdAt: new Date().toISOString()
        };

        return { success: true, garage: this.getGarage(garageId) };
    }

    getGarage(garageId) {
        const garage = this.garages[garageId];

        return garage
            ? { ...garage, vehicles: [...garage.vehicles] }
            : null;
    }

    storeVehicle(garageId, playerId, vehicleId) {
        const garage = this.garages[garageId];

        if (!garage || garage.ownerId !== playerId) {
            return { success: false, message: "Garage access denied." };
        }

        if (!vehicleId) {
            return { success: false, message: "Vehicle ID required." };
        }

        if (garage.vehicles.includes(vehicleId)) {
            return { success: false, message: "Vehicle is already stored." };
        }

        if (garage.vehicles.length >= garage.capacity) {
            return { success: false, message: "Garage is full." };
        }

        garage.vehicles.push(vehicleId);

        return {
            success: true,
            message: "Vehicle stored successfully.",
            garage: this.getGarage(garageId)
        };
    }

    removeVehicle(garageId, playerId, vehicleId) {
        const garage = this.garages[garageId];

        if (!garage || garage.ownerId !== playerId) {
            return { success: false, message: "Garage access denied." };
        }

        const index = garage.vehicles.indexOf(vehicleId);

        if (index === -1) {
            return { success: false, message: "Vehicle not found in garage." };
        }

        garage.vehicles.splice(index, 1);

        return {
            success: true,
            message: "Vehicle removed from garage.",
            garage: this.getGarage(garageId)
        };
    }

    upgradeGarage(garageId, playerId, extraSpaces = 1) {
        const garage = this.garages[garageId];

        if (!garage || garage.ownerId !== playerId) {
            return { success: false, message: "Garage access denied." };
        }

        if (!Number.isInteger(extraSpaces) || extraSpaces < 1) {
            return { success: false, message: "Invalid upgrade amount." };
        }

        garage.capacity += extraSpaces;

        return {
            success: true,
            capacity: garage.capacity
        };
    }

    getAvailableSpaces(garageId) {
        const garage = this.garages[garageId];

        if (!garage) return 0;

        return Math.max(0, garage.capacity - garage.vehicles.length);
    }

    getOwnerGarages(playerId) {
        return Object.values(this.garages)
            .filter(garage => garage.ownerId === playerId)
            .map(garage => this.getGarage(garage.id));
    }

    deleteGarage(garageId, playerId) {
        const garage = this.garages[garageId];

        if (!garage || garage.ownerId !== playerId) {
            return { success: false, message: "Garage access denied." };
        }

        if (garage.vehicles.length > 0) {
            return {
                success: false,
                message: "Remove all vehicles before deleting this garage."
            };
        }

        delete this.garages[garageId];

        return { success: true };
    }
}

window.VehicleGarageSystem = VehicleGarageSystem;
