/* =====================================
   VEYLORA WORLD
   CHARACTER CUSTOMIZATION
   Developer: @yzzimsd
===================================== */

const CharacterSystem = {
  appearance: {
    gender: "female",
    name: "New Student",
    skinTone: "#f1c6ae",
    hairColor: "#382638",
    hairstyle: "long",
    eyeColor: "#654b80",
    outfit: "uniform",
    accessories: []
  },

  options: {
    genders: ["female", "male"],

    hairstyles: [
      "short",
      "long",
      "ponytail",
      "bob",
      "curly",
      "wavy",
      "twin-tails"
    ],

    hairColors: [
      "#382638",
      "#17151a",
      "#754c35",
      "#c69b5b",
      "#d9b6a5",
      "#8a729e",
      "#b86f82"
    ],

    eyeColors: [
      "#654b80",
      "#548b91",
      "#73523e",
      "#333333",
      "#779c6d",
      "#829acb"
    ],

    skinTones: [
      "#f8dfcf",
      "#f1c6ae",
      "#dba98b",
      "#bd8568",
      "#8c604b"
    ],

    outfits: [
      "uniform",
      "casual",
      "sportswear",
      "formal",
      "sleepwear"
    ]
  },

  selectGender(gender) {
    if (!this.options.genders.includes(gender)) return;

    this.appearance.gender = gender;
  },

  setName(name) {
    const cleanName = String(name).trim();

    if (cleanName.length < 1 || cleanName.length > 24) {
      return false;
    }

    this.appearance.name = cleanName;
    return true;
  },

  setHair(style, color) {
    if (this.options.hairstyles.includes(style)) {
      this.appearance.hairstyle = style;
    }

    if (this.options.hairColors.includes(color)) {
      this.appearance.hairColor = color;
    }
  },

  setEyes(color) {
    if (this.options.eyeColors.includes(color)) {
      this.appearance.eyeColor = color;
    }
  },

  setSkinTone(color) {
    if (this.options.skinTones.includes(color)) {
      this.appearance.skinTone = color;
    }
  },

  setOutfit(outfit) {
    if (this.options.outfits.includes(outfit)) {
      this.appearance.outfit = outfit;
    }
  },

  addAccessory(accessory) {
    if (!this.appearance.accessories.includes(accessory)) {
      this.appearance.accessories.push(accessory);
    }
  },

  removeAccessory(accessory) {
    this.appearance.accessories =
      this.appearance.accessories.filter(
        item => item !== accessory
      );
  },

  getAppearance() {
    return structuredClone(this.appearance);
  },

  reset() {
    this.appearance = {
      gender: "female",
      name: "New Student",
      skinTone: "#f1c6ae",
      hairColor: "#382638",
      hairstyle: "long",
      eyeColor: "#654b80",
      outfit: "uniform",
      accessories: []
    };
  }
};

window.CharacterSystem = CharacterSystem;
