/* =====================================
   VEYLORA WORLD
   WORLD TIME SYSTEM
   Developer: @yzzimsd
===================================== */

const TimeSystem = {
  year: 2027,
  month: 1,
  day: 1,
  hour: 7,
  minute: 0,

  weekdays: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
  ],

  months: [
    "January", "February", "March",
    "April", "May", "June",
    "July", "August", "September",
    "October", "November", "December"
  ],

  paused: false,

  getPeriod() {
    if (this.hour >= 5 && this.hour < 12) return "Morning";
    if (this.hour === 12) return "Noon";
    if (this.hour > 12 && this.hour < 17) return "Afternoon";
    if (this.hour >= 17 && this.hour < 20) return "Evening";
    if (this.hour >= 20) return "Night";
    return "Midnight";
  },

  getWeekday() {
    const date = new Date(
      this.year,
      this.month - 1,
      this.day
    );

    return this.weekdays[
      (date.getDay() + 6) % 7
    ];
  },

  getSeason() {
    if ([3, 4, 5].includes(this.month)) return "Spring";
    if ([6, 7, 8].includes(this.month)) return "Summer";
    if ([9, 10, 11].includes(this.month)) return "Autumn";
    return "Winter";
  },

  getTime() {
    return {
      hour: this.hour,
      minute: this.minute,
      period: this.getPeriod()
    };
  },

  getFormattedTime() {
    return (
      String(this.hour).padStart(2, "0") +
      ":" +
      String(this.minute).padStart(2, "0")
    );
  },

  getDate() {
    return {
      weekday: this.getWeekday(),
      day: this.day,
      month: this.months[this.month - 1],
      year: this.year,
      season: this.getSeason()
    };
  },

  advance(minutes = 15) {
    if (this.paused || minutes <= 0) return;

    let total =
      this.hour * 60 +
      this.minute +
      minutes;

    while (total >= 1440) {
      total -= 1440;
      this.advanceDay();
    }

    this.hour = Math.floor(total / 60);
    this.minute = total % 60;

    NeedsSystem.passTime(minutes);
  },

  rewind(minutes = 15) {
    if (minutes <= 0) return;

    let total =
      this.hour * 60 +
      this.minute -
      minutes;

    while (total < 0) {
      total += 1440;
      this.rewindDay();
    }

    this.hour = Math.floor(total / 60);
    this.minute = total % 60;
  },

  advanceDay() {
    this.day++;

    const daysInMonth = new Date(
      this.year,
      this.month,
      0
    ).getDate();

    if (this.day > daysInMonth) {
      this.day = 1;
      this.month++;

      if (this.month > 12) {
        this.month = 1;
        this.year++;
      }
    }
  },

  rewindDay() {
    this.day--;

    if (this.day < 1) {
      this.month--;

      if (this.month < 1) {
        this.month = 12;
        this.year--;
      }

      this.day = new Date(
        this.year,
        this.month,
        0
      ).getDate();
    }
  },

  pause() {
    this.paused = true;
  },

  resume() {
    this.paused = false;
  },

  reset() {
    this.year = 2027;
    this.month = 1;
    this.day = 1;
    this.hour = 7;
    this.minute = 0;
    this.paused = false;
  }
};

window.TimeSystem = TimeSystem;
