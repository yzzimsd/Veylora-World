/* =====================================
   VEYLORA WORLD
   CITY TRANSPORTATION SYSTEM
   Developer: @yzzimsd
===================================== */

const TransportSystem = {
  routes: [
    {
      id: "BUS001",
      name: "University - Mall Route",
      type: "Bus",
      stops: [
        "Veylora University",
        "Student Dormitories",
        "Central Mall",
        "Downtown",
        "City Terminal"
      ],
      fare: 15,
      intervalMinutes: 20
    },
    {
      id: "BUS002",
      name: "University - Beach Route",
      type: "Bus",
      stops: [
        "Veylora University",
        "City Park",
        "Residential District",
        "Coastal District",
        "Veylora Beach"
      ],
      fare: 25,
      intervalMinutes: 30
    },
    {
      id: "TRAIN001",
      name: "Veylora City Rail",
      type: "Train",
      stops: [
        "University Station",
        "Central Station",
        "Mall Station",
        "Downtown Station",
        "Coastal Station"
      ],
      fare: 25,
      intervalMinutes: 10
    }
  ],

  localTransport: [
    {
      type: "Taxi",
      startingFare: 50,
      farePerKilometer: 15
    },
    {
      type: "Regular Tricycle",
      startingFare: 15,
      farePerKilometer: 8
    },
    {
      type: "Mini Tricycle",
      startingFare: 10,
      farePerKilometer: 6
    },
    {
      type: "Passenger Van",
      startingFare: 20,
      farePerKilometer: 5
    }
  ],

  travelHistory: [],

  getRoutes() {
    return this.routes;
  },

  getRoute(routeId) {
    return this.routes.find(
      route => route.id === routeId
    ) || null;
  },

  getStops(routeId) {
    const route = this.getRoute(routeId);

    return route ? route.stops : [];
  },

  calculateLocalFare(type, distance) {
    const transport = this.localTransport.find(
      item => item.type === type
    );

    if (!transport || distance < 0) return false;

    return Math.ceil(
      transport.startingFare +
      transport.farePerKilometer * distance
    );
  },

  boardRoute(playerId, routeId, destination) {
    const route = this.getRoute(routeId);

    if (!route || !playerId) return false;

    if (!route.stops.includes(destination)) {
      return {
        success: false,
        message: "Destination is not on this route."
      };
    }

    const payment = window.BankSystem?.pay(
      playerId,
      route.fare,
      route.type + " fare: " + route.name
    );

    if (!payment || payment.success !== true) {
      return {
        success: false,
        message: "Insufficient balance."
      };
    }

    const trip = {
      id: crypto.randomUUID(),
      playerId,
      routeId,
      routeName: route.name,
      transportType: route.type,
      destination,
      fare: route.fare,
      boardedAt: new Date().toISOString(),
      status: "In Transit"
    };

    this.travelHistory.push(trip);

    return {
      success: true,
      trip,
      remainingBalance: payment.remainingBalance
    };
  },

  completeTrip(tripId) {
    const trip = this.travelHistory.find(
      item => item.id === tripId
    );

    if (!trip || trip.status !== "In Transit") {
      return false;
    }

    trip.status = "Completed";
    trip.completedAt = new Date().toISOString();

    return trip;
  },

  bookLocalTransport(playerId, type, distance) {
    const fare = this.calculateLocalFare(type, distance);

    if (fare === false) return false;

    const payment = window.BankSystem?.pay(
      playerId,
      fare,
      type + " transportation fare"
    );

    if (!payment || payment.success !== true) {
      return {
        success: false,
        message: "Insufficient balance."
      };
    }

    const trip = {
      id: crypto.randomUUID(),
      playerId,
      transportType: type,
      distance,
      fare,
      status: "Booked",
      bookedAt: new Date().toISOString()
    };

    this.travelHistory.push(trip);

    return {
      success: true,
      trip,
      remainingBalance: payment.remainingBalance
    };
  },

  getTravelHistory(playerId) {
    return this.travelHistory.filter(
      trip => trip.playerId === playerId
    );
  }
};

window.TransportSystem = TransportSystem;
