/* =====================================
   VEYLORA WORLD
   WEATHER SYSTEM
   Developer: @yzzimsd
===================================== */

const WeatherSystem = {
  current: "Sunny",
  temperature: 27,
  wind: "Light",
  intensity: 0,

  weatherTypes: [
    "Sunny",
    "Cloudy",
    "Windy",
    "Rainy",
    "Heavy Rain",
    "Thunderstorm",
    "Foggy"
  ],

  descriptions: {
    Sunny: "A bright and beautiful day.",
    Cloudy: "The sky is covered with clouds.",
    Windy: "A cool breeze moves through the city.",
    Rainy: "Light rain is falling.",
    "Heavy Rain": "Heavy rain is falling across the city.",
    Thunderstorm: "Thunderstorms are passing through.",
    Foggy: "A soft fog covers the surroundings."
  },

  setWeather(type) {
    if (!this.weatherTypes.includes(type)) {
      return false;
    }

    this.current = type;

    const settings = {
      Sunny: { temperature: 29, wind: "Light", intensity: 0 },
      Cloudy: { temperature: 25, wind: "Light", intensity: 1 },
      Windy: { temperature: 24, wind: "Strong", intensity: 1 },
      Rainy: { temperature: 23, wind: "Light", intensity: 2 },
      "Heavy Rain": { temperature: 21, wind: "Strong", intensity: 3 },
      Thunderstorm: { temperature: 20, wind: "Strong", intensity: 4 },
      Foggy: { temperature: 22, wind: "Light", intensity: 1 }
    };

    Object.assign(this, settings[type]);

    return true;
  },

  randomWeather() {
    const index = Math.floor(
      Math.random() * this.weatherTypes.length
    );

    this.setWeather(this.weatherTypes[index]);

    return this.getWeather();
  },

  getWeather() {
    return {
      condition: this.current,
      temperature: this.temperature,
      wind: this.wind,
      intensity: this.intensity,
      description: this.descriptions[this.current]
    };
  },

  getActivityEffect() {
    switch (this.current) {
      case "Sunny":
        return "Outdoor activities are comfortable.";

      case "Rainy":
      case "Heavy Rain":
      case "Thunderstorm":
        return "Some outdoor activities may be postponed.";

      case "Foggy":
        return "Visibility is reduced.";

      case "Windy":
        return "Outdoor activities may be affected by wind.";

      default:
        return "Normal outdoor conditions.";
    }
  },

  reset() {
    this.setWeather("Sunny");
  }
};

window.WeatherSystem = WeatherSystem;
