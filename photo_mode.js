/* =====================================
   VEYLORA WORLD
   PHOTO MODE SYSTEM
   Developer: @yzzimsd
===================================== */

const PhotoModeSystem = {
  photos: {},
  settings: {
    mode: "Normal",
    zoom: 1,
    rotation: 0,
    filter: "None",
    showInterface: true
  },

  getGallery(playerId) {
    if (!this.photos[playerId]) {
      this.photos[playerId] = [];
    }

    return this.photos[playerId];
  },

  setMode(mode) {
    const modes = [
      "Normal",
      "Selfie",
      "Group",
      "Landscape",
      "Portrait"
    ];

    if (!modes.includes(mode)) return false;

    this.settings.mode = mode;
    return true;
  },

  setZoom(value) {
    value = Number(value);

    if (!Number.isFinite(value)) return false;

    this.settings.zoom = Math.max(
      0.5,
      Math.min(3, value)
    );

    return this.settings.zoom;
  },

  setRotation(value) {
    value = Number(value);

    if (!Number.isFinite(value)) return false;

    this.settings.rotation = value % 360;

    return true;
  },

  setFilter(filter) {
    const filters = [
      "None",
      "Warm",
      "Cool",
      "Soft",
      "Vintage",
      "Lavender",
      "Monochrome"
    ];

    if (!filters.includes(filter)) return false;

    this.settings.filter = filter;
    return true;
  },

  toggleInterface() {
    this.settings.showInterface =
      !this.settings.showInterface;

    return this.settings.showInterface;
  },

  capture(playerId, photoData = {}) {
    if (!playerId) return false;

    const photo = {
      id: "PHOTO-" + Date.now(),
      title: photoData.title || "My Veylora Memory",
      caption: String(photoData.caption || "").slice(0, 200),
      image: photoData.image || null,
      location: photoData.location || "Unknown Location",
      mode: this.settings.mode,
      filter: this.settings.filter,
      zoom: this.settings.zoom,
      favorite: false,
      takenAt: new Date().toISOString()
    };

    this.getGallery(playerId).unshift(photo);

    return photo;
  },

  toggleFavorite(playerId, photoId) {
    const photo = this.getGallery(playerId).find(
      item => item.id === photoId
    );

    if (!photo) return false;

    photo.favorite = !photo.favorite;

    return photo.favorite;
  },

  getFavorites(playerId) {
    return this.getGallery(playerId).filter(
      photo => photo.favorite
    );
  },

  deletePhoto(playerId, photoId) {
    const gallery = this.getGallery(playerId);
    const previousLength = gallery.length;

    this.photos[playerId] = gallery.filter(
      photo => photo.id !== photoId
    );

    return this.photos[playerId].length !== previousLength;
  },

  getSettings() {
    return { ...this.settings };
  }
};

window.PhotoModeSystem = PhotoModeSystem;
