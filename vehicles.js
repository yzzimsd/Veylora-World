/* =====================================
   VEYLORA WORLD
   VEHICLE SYSTEM
   Developer: @yzzimsd
===================================== */

const VehicleSystem = {
  dealership: [
    { id: "V001", name: "City Hatchback", type: "Car", category: "Hatchback", price: 650000 },
    { id: "V002", name: "Elegance Sedan", type: "Car", category: "Sedan", price: 950000 },
    { id: "V003", name: "Family SUV", type: "Car", category: "SUV", price: 1600000 },
    { id: "V004", name: "Velocity Sports", type: "Car", category: "Sports Car", price: 3500000 },
    { id: "V005", name: "Royal Luxury", type: "Car", category: "Luxury Car", price: 5200000 },

    { id: "V006", name: "City Scooter", type: "Motorcycle", category: "Scooter", price: 75000 },
    { id: "V007", name: "Street Rider", type: "Motorcycle", category: "Standard", price: 110000 },
    { id: "V008", name: "Sport Rider", type: "Motorcycle", category: "Sport", price: 180000 },

    { id: "V009", name: "Mountain Bike", type: "Bicycle", category: "Mountain", price: 18000 },
    { id: "V010", name: "City Bicycle", type: "Bicycle", category: "City", price: 8500 },

    { id: "V011", name: "Mini Passenger Van", type: "Van", category: "Mini Van", price: 950000 },
    { id: "V012", name: "Family Passenger Van", type: "Van", category: "Passenger Van", price: 1800000 },

    { id: "V013", name: "Mini Tricycle", type: "Tricycle", category: "Mini Tricycle", price: 55000 },
    { id: "V014", name: "Regular Tricycle", type: "Tricycle", category: "Regular Tricycle", price: 95000 }
  ],

  ownedVehicles: {},
  garages: {},
  testDrives: [],
  maintenanceRecords: [],

  getDealership() {
    return this.dealership;
  },

  findVehicle(vehicleId) {
    return this.dealership.find(
      vehicle => vehicle.id === vehicleId
    ) || null;
  },

  buyVehicle(playerId, vehicleId, color = "White") {
    const vehicle = this.findVehicle(vehicleId);

    if (!vehicle || !playerId) return false;

    if (!window.BankSystem) {
      return {
        success: false,
        message: "Bank system is unavailable."
      };
    }

    const payment = window.BankSystem.pay(
      playerId,
      vehicle.price,
      "Vehicle purchase: " + vehicle.name
    );

    if (!payment || payment.success !== true) {
      return {
        success: false,
        message: "Insufficient balance."
      };
    }

    const owned = {
      id: crypto.randomUUID(),
      vehicleId,
      ownerId: playerId,
      name: vehicle.name,
      type: vehicle.type,
      category: vehicle.category,
      color,
      purchasePrice: vehicle.price,
      fuel: 100,
      condition: 100,
      purchasedAt: new Date().toISOString()
    };

    if (!this.ownedVehicles[playerId]) {
      this.ownedVehicles[playerId] = [];
    }

    this.ownedVehicles[playerId].push(owned);

    return {
      success: true,
      vehicle: owned,
      remainingBalance: payment.remainingBalance
    };
  },

  getOwnedVehicles(playerId) {
    return this.ownedVehicles[playerId] || [];
  },

  customizeColor(playerId, ownedVehicleId, color) {
    const vehicle = this.getOwnedVehicles(playerId).find(
      item => item.id === ownedVehicleId
    );

    if (!vehicle || !color) return false;

    vehicle.color = color;

    return true;
  },

  createGarage(playerId, capacity = 3) {
    if (!playerId || this.garages[playerId]) return false;

    this.garages[playerId] = {
      capacity,
      parkedVehicles: []
    };

    return this.garages[playerId];
  },

  parkVehicle(playerId, vehicleId) {
    const garage = this.garages[playerId];

    const vehicle = this.getOwnedVehicles(playerId).find(
      item => item.id === vehicleId
    );

    if (!garage || !vehicle) return false;

    if (garage.parkedVehicles.includes(vehicleId)) {
      return false;
    }

    if (garage.parkedVehicles.length >= garage.capacity) {
      return false;
    }

    garage.parkedVehicles.push(vehicleId);

    return true;
  },

  retrieveVehicle(playerId, vehicleId) {
    const garage = this.garages[playerId];

    if (!garage) return false;

    const index = garage.parkedVehicles.indexOf(vehicleId);

    if (index < 0) return false;

    garage.parkedVehicles.splice(index, 1);

    return true;
  },

  useFuel(playerId, vehicleId, amount) {
    const vehicle = this.getOwnedVehicles(playerId).find(
      item => item.id === vehicleId
    );

    if (!vehicle || amount <= 0) return false;

    vehicle.fuel = Math.max(0, vehicle.fuel - amount);

    return vehicle.fuel;
  },

  refuel(playerId, vehicleId, amount) {
    const vehicle = this.getOwnedVehicles(playerId).find(
      item => item.id === vehicleId
    );

    if (!vehicle || amount <= 0) return false;

    const added = Math.min(amount, 100 - vehicle.fuel);

    vehicle.fuel += added;

    return {
      fuel: vehicle.fuel,
      added
    };
  },

  recordMaintenance(playerId, vehicleId, description, cost = 0) {
    const vehicle = this.getOwnedVehicles(playerId).find(
      item => item.id === vehicleId
    );

    if (!vehicle || !description || cost < 0) return false;

    if (cost > 0) {
      const payment = window.BankSystem?.pay(
        playerId,
        cost,
        "Vehicle maintenance: " + description
      );

      if (!payment || payment.success !== true) {
        return false;
      }
    }

    vehicle.condition = 100;

    const record = {
      id: crypto.randomUUID(),
      vehicleId,
      description,
      cost,
      date: new Date().toISOString()
    };

    this.maintenanceRecords.push(record);

    return record;
  },

  recordTestDrive(playerId, vehicleId) {
    const vehicle = this.findVehicle(vehicleId);

    if (!vehicle) return false;

    const record = {
      id: crypto.randomUUID(),
      playerId,
      vehicleId,
      vehicleName: vehicle.name,
      date: new Date().toISOString()
    };

    this.testDrives.push(record);

    return record;
  }
};

window.VehicleSystem = VehicleSystem;
