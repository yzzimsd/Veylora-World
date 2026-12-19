/* =====================================
   VEYLORA WORLD
   EVENTS AND FESTIVALS SYSTEM
   Developer: @yzzimsd
===================================== */

const EventsSystem = {
  eventCatalog: [
    {
      id: "EV001",
      name: "University Foundation Day",
      category: "University",
      description: "Celebrate the founding of Veylora University.",
      ticketPrice: 0
    },
    {
      id: "EV002",
      name: "Spring Flower Festival",
      category: "Seasonal",
      description: "Enjoy flowers, decorations and outdoor activities.",
      ticketPrice: 100
    },
    {
      id: "EV003",
      name: "Summer Beach Festival",
      category: "Community",
      description: "Enjoy beach activities and seaside performances.",
      ticketPrice: 150
    },
    {
      id: "EV004",
      name: "City Music Concert",
      category: "Concert",
      description: "Watch local bands and musical performers.",
      ticketPrice: 350
    },
    {
      id: "EV005",
      name: "Christmas Celebration",
      category: "Holiday",
      description: "Enjoy lights, gifts and holiday activities.",
      ticketPrice: 0
    },
    {
      id: "EV006",
      name: "New Year Countdown",
      category: "Holiday",
      description: "Celebrate the new year with the city.",
      ticketPrice: 0
    },
    {
      id: "EV007",
      name: "Valentine Friendship Fair",
      category: "Community",
      description: "Celebrate friendship and wholesome connections.",
      ticketPrice: 100
    },
    {
      id: "EV008",
      name: "Downtown Night Market",
      category: "Market",
      description: "Explore food stalls, crafts and local shops.",
      ticketPrice: 0
    },
    {
      id: "EV009",
      name: "University Club Fair",
      category: "University",
      description: "Discover clubs and meet other students.",
      ticketPrice: 0
    },
    {
      id: "EV010",
      name: "Cultural Diversity Festival",
      category: "Cultural",
      description: "Experience different cultures, food and performances.",
      ticketPrice: 100
    }
  ],

  scheduledEvents: [],
  attendance: {},

  getCatalog() {
    return this.eventCatalog;
  },

  getEvent(eventId) {
    return this.eventCatalog.find(
      event => event.id === eventId
    ) || null;
  },

  scheduleEvent(eventId, date, location) {
    const event = this.getEvent(eventId);

    if (!event || !date || !location) return false;

    const scheduled = {
      id: crypto.randomUUID(),
      eventId,
      name: event.name,
      date,
      location,
      status: "Scheduled"
    };

    this.scheduledEvents.push(scheduled);

    return scheduled;
  },

  getScheduledEvents() {
    return this.scheduledEvents;
  },

  joinEvent(playerId, eventId) {
    const event = this.getEvent(eventId);

    if (!event || !playerId) {
      return {
        success: false,
        message: "Event unavailable."
      };
    }

    const key = playerId + "_" + eventId;

    if (this.attendance[key]) {
      return {
        success: false,
        message: "You already joined this event."
      };
    }

    if (event.ticketPrice > 0) {
      if (!window.BankSystem) {
        return {
          success: false,
          message: "MyBank unavailable."
        };
      }

      const payment = window.BankSystem.pay(
        playerId,
        event.ticketPrice,
        "Event ticket: " + event.name
      );

      if (!payment || payment.success !== true) {
        return {
          success: false,
          message: "Insufficient balance."
        };
      }
    }

    this.attendance[key] = {
      playerId,
      eventId,
      eventName: event.name,
      joinedAt: new Date().toISOString(),
      status: "Registered"
    };

    return {
      success: true,
      attendance: this.attendance[key]
    };
  },

  attendEvent(playerId, eventId) {
    const key = playerId + "_" + eventId;
    const record = this.attendance[key];

    if (!record) return false;

    record.status = "Attended";
    record.attendedAt = new Date().toISOString();

    return true;
  },

  getPlayerEvents(playerId) {
    return Object.values(this.attendance).filter(
      record => record.playerId === playerId
    );
  },

  reset() {
    this.scheduledEvents = [];
    this.attendance = {};
  }
};

window.EventsSystem = EventsSystem;
