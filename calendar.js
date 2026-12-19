/* =====================================
   VEYLORA WORLD
   CALENDAR SYSTEM
   Developer: @yzzimsd
===================================== */

const CalendarSystem = {
  events: [],

  categories: [
    "University",
    "Examination",
    "Assignment",
    "Birthday",
    "Club Activity",
    "Festival",
    "Concert",
    "Personal",
    "Appointment"
  ],

  addEvent(data) {
    if (!data || !data.title || !data.date) {
      return {
        success: false,
        message: "Event title and date are required."
      };
    }

    const event = {
      id: crypto.randomUUID(),
      title: data.title,
      description: data.description || "",
      category: data.category || "Personal",
      date: data.date,
      time: data.time || "09:00",
      location: data.location || "",
      reminder: data.reminder !== false,
      completed: false,
      createdAt: new Date().toISOString()
    };

    this.events.push(event);

    return {
      success: true,
      event
    };
  },

  getEvents() {
    return [...this.events].sort(
      (a, b) => new Date(a.date + "T" + a.time) -
                new Date(b.date + "T" + b.time)
    );
  },

  getUpcomingEvents() {
    const now = new Date();

    return this.getEvents().filter(event =>
      !event.completed &&
      new Date(event.date + "T" + event.time) >= now
    );
  },

  getEventsByCategory(category) {
    return this.getEvents().filter(
      event => event.category === category
    );
  },

  getEventsByDate(date) {
    return this.getEvents().filter(
      event => event.date === date
    );
  },

  editEvent(eventId, changes) {
    const event = this.events.find(
      item => item.id === eventId
    );

    if (!event || !changes) return false;

    Object.assign(event, changes);

    return {
      success: true,
      event
    };
  },

  completeEvent(eventId) {
    const event = this.events.find(
      item => item.id === eventId
    );

    if (!event) return false;

    event.completed = true;

    return true;
  },

  deleteEvent(eventId) {
    const previousLength = this.events.length;

    this.events = this.events.filter(
      event => event.id !== eventId
    );

    return this.events.length < previousLength;
  },

  getReminders() {
    return this.getUpcomingEvents().filter(
      event => event.reminder
    );
  },

  getTodayEvents() {
    const today = new Date().toISOString().split("T")[0];

    return this.getEventsByDate(today);
  },

  clearCompleted() {
    this.events = this.events.filter(
      event => !event.completed
    );
  },

  reset() {
    this.events = [];
  }
};

window.CalendarSystem = CalendarSystem;
