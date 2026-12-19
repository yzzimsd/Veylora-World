/* =====================================
   VEYLORA WORLD
   TRAVEL SYSTEM
   Developer: @yzzimsd
===================================== */

const TravelSystem = {
  destinations: [
    {
      id: "TR001",
      name: "Manila",
      country: "Philippines",
      type: "Domestic",
      fare: 2500
    },
    {
      id: "TR002",
      name: "Cebu",
      country: "Philippines",
      type: "Domestic",
      fare: 1800
    },
    {
      id: "TR003",
      name: "Palawan",
      country: "Philippines",
      type: "Domestic",
      fare: 3200
    },
    {
      id: "TR004",
      name: "Tokyo",
      country: "Japan",
      type: "International",
      fare: 18000
    },
    {
      id: "TR005",
      name: "Seoul",
      country: "South Korea",
      type: "International",
      fare: 16000
    },
    {
      id: "TR006",
      name: "Singapore",
      country: "Singapore",
      type: "International",
      fare: 12000
    },
    {
      id: "TR007",
      name: "Paris",
      country: "France",
      type: "International",
      fare: 35000
    }
  ],

  bookings: [],
  travelHistory: [],

  getDestinations() {
    return this.destinations;
  },

  findDestination(destinationId) {
    return this.destinations.find(
      destination => destination.id === destinationId
    ) || null;
  },

  bookFlight(playerId, destinationId, travelDate) {
    const destination = this.findDestination(destinationId);

    if (!destination || !playerId || !travelDate) {
      return {
        success: false,
        message: "Invalid booking details."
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
      destination.fare,
      "Flight to " + destination.name
    );

    if (!payment || payment.success !== true) {
      return {
        success: false,
        message: "Insufficient MyBank balance."
      };
    }

    const booking = {
      id: crypto.randomUUID(),
      playerId,
      destination,
      travelDate,
      status: "Confirmed",
      ticketNumber: "VY-" + Math.floor(
        100000 + Math.random() * 900000
      ),
      bookedAt: new Date().toISOString()
    };

    this.bookings.push(booking);

    return {
      success: true,
      booking
    };
  },

  getBookings(playerId) {
    return this.bookings.filter(
      booking => booking.playerId === playerId
    );
  },

  cancelBooking(playerId, bookingId) {
    const booking = this.bookings.find(
      item =>
        item.id === bookingId &&
        item.playerId === playerId
    );

    if (!booking || booking.status !== "Confirmed") {
      return false;
    }

    booking.status = "Cancelled";

    return true;
  },

  completeTravel(playerId, bookingId, companions = []) {
    const booking = this.bookings.find(
      item =>
        item.id === bookingId &&
        item.playerId === playerId
    );

    if (!booking || booking.status !== "Confirmed") {
      return false;
    }

    booking.status = "Completed";

    const trip = {
      id: crypto.randomUUID(),
      playerId,
      destination: booking.destination.name,
      country: booking.destination.country,
      companions,
      date: new Date().toISOString()
    };

    this.travelHistory.push(trip);

    return trip;
  },

  getTravelHistory(playerId) {
    return this.travelHistory.filter(
      trip => trip.playerId === playerId
    );
  },

  reset() {
    this.bookings = [];
    this.travelHistory = [];
  }
};

window.TravelSystem = TravelSystem;
