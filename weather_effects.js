/* =====================================
   VEYLORA WORLD
   WEATHER VISUAL EFFECTS
   Developer: @yzzimsd
===================================== */

const WeatherEffectsSystem = {
  particles: [],
  scene: null,
  THREE: null,
  currentWeather: "Sunny",
  maxParticles: 500,

  init(scene, THREE) {
    if (!scene || !THREE) {
      return false;
    }

    this.clear();

    this.scene = scene;
    this.THREE = THREE;

    return true;
  },

  clear() {
    if (this.scene) {
      this.particles.forEach(particle => {
        this.scene.remove(particle);

        particle.geometry?.dispose();
        particle.material?.dispose();
      });
    }

    this.particles = [];
  },

  getWeatherSettings(weather) {
    const settings = {
      Sunny: {
        count: 0,
        color: 0xffffff,
        speed: 0
      },

      Cloudy: {
        count: 0,
        color: 0xffffff,
        speed: 0
      },

      Rainy: {
        count: 150,
        color: 0x9bbbd6,
        speed: 0.35
      },

      "Heavy Rain": {
        count: 350,
        color: 0x7899bd,
        speed: 0.8
      },

      Snowy: {
        count: 200,
        color: 0xffffff,
        speed: 0.08
      },

      Autumn: {
        count: 100,
        color: 0xd99042,
        speed: 0.04
      },

      CherryBlossom: {
        count: 120,
        color: 0xffb6cf,
        speed: 0.025
      },

      Foggy: {
        count: 0,
        color: 0xdce2e8,
        speed: 0
      }
    };

    return settings[weather] || settings.Sunny;
  },

  setWeather(weather) {
    if (!this.scene || !this.THREE) {
      return false;
    }

    this.clear();

    this.currentWeather = weather;

    const settings = this.getWeatherSettings(weather);

    if (!settings.count) return true;

    const THREE = this.THREE;

    for (let i = 0; i < settings.count; i++) {
      const geometry = new THREE.SphereGeometry(
        weather === "Rainy" || weather === "Heavy Rain"
          ? 0.025
          : 0.045,
        5,
        5
      );

      const material = new THREE.MeshBasicMaterial({
        color: settings.color,
        transparent: true,
        opacity: 0.75
      });

      const particle = new THREE.Mesh(geometry, material);

      particle.position.set(
        (Math.random() - 0.5) * 35,
        Math.random() * 18,
        (Math.random() - 0.5) * 35
      );

      particle.userData = {
        speed: settings.speed * (0.7 + Math.random() * 0.6),
        drift: (Math.random() - 0.5) * 0.03
      };

      this.scene.add(particle);
      this.particles.push(particle);
    }

    return true;
  },

  update(delta = 0.016) {
    if (!this.scene || !this.THREE) return;

    const weather = this.currentWeather;

    this.particles.forEach(particle => {
      const speed = particle.userData.speed;

      if (weather === "Rainy" || weather === "Heavy Rain") {
        particle.position.y -= speed * delta * 60;
      } else {
        particle.position.y -= speed * delta * 60;
        particle.position.x +=
          particle.userData.drift * delta * 60;

        particle.rotation.z += 0.01 * delta * 60;
      }

      if (particle.position.y < 0) {
        particle.position.y = 15 + Math.random() * 5;

        particle.position.x =
          (Math.random() - 0.5) * 35;

        particle.position.z =
          (Math.random() - 0.5) * 35;
      }
    });
  },

  getCurrentWeather() {
    return this.currentWeather;
  },

  destroy() {
    this.clear();
    this.scene = null;
    this.THREE = null;
    this.currentWeather = "Sunny";
  }
};

window.WeatherEffectsSystem = WeatherEffectsSystem;
