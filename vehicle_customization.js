/* =====================================
   VEYLORA WORLD
   VEHICLE CUSTOMIZATION SYSTEM
   Developer: @yzzimsd
===================================== */

const VehicleCustomizationSystem = {
  customizations: {},

  options: {
    paintColors: [
      "#FFFFFF",
      "#000000",
      "#E8A0B8",
      "#B9A4E8",
      "#A8D8C8",
      "#C9A36A",
      "#D94B4B",
      "#4779B8",
      "#777777",
      "#F4D35E"
    ],

    interiorColors: [
      "Black",
      "Cream",
      "Brown",
      "Gray",
      "Burgundy"
    ],

    wheelStyles: [
      "Classic",
      "Sport",
      "Luxury",
      "Off-road"
    ],

    accessories: [
      "Spoiler",
      "Roof Rack",
      "Decorative Mirror",
      "Ribbons",
      "Stickers",
      "Custom Seat Covers"
    ]
  },

  getCustomization(vehicleId) {
    if (!this.customizations[vehicleId]) {
      this.customizations[vehicleId] = {
        paintColor: "#FFFFFF",
        interiorColor: "Black",
        wheelStyle: "Classic",
        tint: 0,
        licensePlate: "VEY-0001",
        accessories: []
      };
    }

    return this.customizations[vehicleId];
  },

  setPaintColor(vehicleId, color) {
    if (!this.options.paintColors.includes(color)) {
      return false;
    }

    this.getCustomization(vehicleId).paintColor = color;

    return true;
  },

  setInteriorColor(vehicleId, color) {
    if (!this.options.interiorColors.includes(color)) {
      return false;
    }

    this.getCustomization(vehicleId).interiorColor = color;

    return true;
  },

  setWheelStyle(vehicleId, style) {
    if (!this.options.wheelStyles.includes(style)) {
      return false;
    }

    this.getCustomization(vehicleId).wheelStyle = style;

    return true;
  },

  setTint(vehicleId, value) {
    value = Number(value);

    if (!Number.isFinite(value)) return false;

    this.getCustomization(vehicleId).tint =
      Math.max(0, Math.min(80, value));

    return true;
  },

  setLicensePlate(vehicleId, plate) {
    if (
      typeof plate !== "string" ||
      !/^[A-Za-z0-9 -]{1,10}$/.test(plate)
    ) {
      return false;
    }

    this.getCustomization(vehicleId).licensePlate =
      plate.toUpperCase();

    return true;
  },

  addAccessory(vehicleId, accessory) {
    if (!this.options.accessories.includes(accessory)) {
      return false;
    }

    const customization = this.getCustomization(vehicleId);

    if (customization.accessories.includes(accessory)) {
      return false;
    }

    customization.accessories.push(accessory);

    return true;
  },

  removeAccessory(vehicleId, accessory) {
    const customization = this.getCustomization(vehicleId);

    customization.accessories =
      customization.accessories.filter(
        item => item !== accessory
      );

    return true;
  },

  getOptions() {
    return JSON.parse(JSON.stringify(this.options));
  },

  getAllCustomizations() {
    return JSON.parse(JSON.stringify(this.customizations));
  }
};

window.VehicleCustomizationSystem = VehicleCustomizationSystem;
