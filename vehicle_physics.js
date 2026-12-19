/* =====================================
   VEYLORA WORLD
   VEHICLE PHYSICS SYSTEM
   Developer: @yzzimsd
===================================== */

const VehiclePhysicsSystem = {
  vehicles: {},

  vehicleTypes: {
    car: {
      acceleration: 0.012,
      maxSpeed: 0.8,
      braking: 0.025,
      steering: 0.035
    },

    motorcycle: {
      acceleration: 0.018,
      maxSpeed: 1.0,
      braking: 0.03,
      steering: 0.045
    },

    bicycle: {
      acceleration: 0.006,
      maxSpeed: 0.35,
      braking: 0.018,
      steering: 0.04
    },

    van: {
      acceleration: 0.008,
      maxSpeed: 0.65,
      braking: 0.02,
      steering: 0.025
    },

    tricycle: {
      acceleration: 0.009,
      maxSpeed: 0.4,
      braking: 0.02,
      steering: 0.03
    }
  },

  createVehicle(vehicleId, type = "car") {
    if (!vehicleId || this.vehicles[vehicleId]) {
      return false;
    }

    const settings =
      this.vehicleTypes[type] || this.vehicleTypes.car;

    this.vehicles[vehicleId] = {
      id: vehicleId,
      type,
      speed: 0,
      direction: 0,
      acceleration: 0,
      steering: 0,
      settings,
      engineOn: false
    };

    return this.vehicles[vehicleId];
  },

  startEngine(vehicleId) {
    const vehicle = this.vehicles[vehicleId];

    if (!vehicle) return false;

    vehicle.engineOn = true;
    return true;
  },

  stopEngine(vehicleId) {
    const vehicle = this.vehicles[vehicleId];

    if (!vehicle) return false;

    vehicle.engineOn = false;
    vehicle.speed = 0;
    vehicle.acceleration = 0;

    return true;
  },

  accelerate(vehicleId) {
    const vehicle = this.vehicles[vehicleId];

    if (!vehicle || !vehicle.engineOn) return false;

    vehicle.acceleration = vehicle.settings.acceleration;

    return true;
  },

  brake(vehicleId) {
    const vehicle = this.vehicles[vehicleId];

    if (!vehicle) return false;

    vehicle.speed *= 0.75;

    if (Math.abs(vehicle.speed) < 0.01) {
      vehicle.speed = 0;
    }

    return true;
  },

  reverse(vehicleId) {
    const vehicle = this.vehicles[vehicleId];

    if (!vehicle || !vehicle.engineOn) return false;

    vehicle.speed = -Math.min(
      0.15,
      vehicle.settings.maxSpeed * 0.25
    );

    return true;
  },

  steer(vehicleId, direction) {
    const vehicle = this.vehicles[vehicleId];

    if (!vehicle) return false;

    vehicle.steering = Math.max(
      -1,
      Math.min(1, Number(direction) || 0)
    );

    return true;
  },

  update(vehicleId, delta = 1) {
    const vehicle = this.vehicles[vehicleId];

    if (!vehicle) return null;

    const settings = vehicle.settings;

    if (vehicle.engineOn && vehicle.acceleration > 0) {
      vehicle.speed += vehicle.acceleration * delta;
    } else {
      vehicle.speed *= Math.pow(0.985, delta);
    }

    vehicle.speed = Math.max(
      -settings.maxSpeed * 0.25,
      Math.min(settings.maxSpeed, vehicle.speed)
    );

    if (Math.abs(vehicle.speed) < 0.001) {
      vehicle.speed = 0;
    }

    if (Math.abs(vehicle.speed) > 0.001) {
      vehicle.direction +=
        vehicle.steering *
        settings.steering *
        Math.min(1, Math.abs(vehicle.speed) * 2) *
        delta;
    }

    vehicle.acceleration = 0;

    return {
      speed: vehicle.speed,
      direction: vehicle.direction
    };
  },

  getVehicle(vehicleId) {
    return this.vehicles[vehicleId] || null;
  },

  removeVehicle(vehicleId) {
    if (!this.vehicles[vehicleId]) return false;

    delete this.vehicles[vehicleId];
    return true;
  }
};

window.VehiclePhysicsSystem = VehiclePhysicsSystem;
