/* =====================================
   VEYLORA WORLD
   CITY MAP SYSTEM
   Developer: @yzzimsd
===================================== */

const MapSystem = {
  districts: [
    {
      id: "university",
      name: "University District",
      description: "Campus, classrooms, dormitories and library.",
      locations: [
        "Veylora University",
        "University Dormitory",
        "University Library",
        "Student Cafeteria",
        "Sports Complex"
      ]
    },
    {
      id: "commercial",
      name: "Commercial District",
      description: "Shopping, restaurants and entertainment.",
      locations: [
        "Veylora Mall",
        "City Supermarket",
        "Fashion Avenue",
        "Cinema",
        "Restaurants"
      ]
    },
    {
      id: "residential",
      name: "Residential District",
      description: "Neighborhoods, parks and family homes.",
      locations: [
        "Greenwood Village",
        "Residential Park",
        "Real Estate Office",
        "Community Center"
      ]
    },
    {
      id: "coastal",
      name: "Coastal District",
      description: "Beaches, seaside restaurants and boardwalks.",
      locations: [
        "Veylora Beach",
        "Seaside Boardwalk",
        "Fishing Pier",
        "Coastal Restaurant"
      ]
    },
    {
      id: "downtown",
      name: "Downtown District",
      description: "Business offices and city services.",
      locations: [
        "City Hall",
        "Central Hospital",
        "Police Station",
        "Business Center",
        "Vehicle Dealership",
        "Train Station"
      ]
    }
  ],

  favorites: [],
  travelHistory: [],

  getDistricts() {
    return this.districts;
  },

  getDistrict(districtId) {
    return this.districts.find(
      district => district.id === districtId
    ) || null;
  },

  getAllLocations() {
    return this.districts.flatMap(district =>
      district.locations.map(location => ({
        name: location,
        districtId: district.id,
        districtName: district.name
      }))
    );
  },

  searchLocation(query) {
    if (!query) return [];

    const search = query.toLowerCase();

    return this.getAllLocations().filter(location =>
      location.name.toLowerCase().includes(search) ||
      location.districtName.toLowerCase().includes(search)
    );
  },

  addFavorite(locationName) {
    const exists = this.getAllLocations().some(
      location => location.name === locationName
    );

    if (!exists || this.favorites.includes(locationName)) {
      return false;
    }

    this.favorites.push(locationName);
    return true;
  },

  removeFavorite(locationName) {
    this.favorites = this.favorites.filter(
      name => name !== locationName
    );

    return true;
  },

  getFavorites() {
    return this.favorites;
  },

  recordTravel(origin, destination, transport) {
    if (!origin || !destination) return false;

    const trip = {
      id: crypto.randomUUID(),
      origin,
      destination,
      transport: transport || "Walking",
      date: new Date().toISOString()
    };

    this.travelHistory.push(trip);

    return trip;
  },

  getTravelHistory() {
    return this.travelHistory;
  },

  reset() {
    this.favorites = [];
    this.travelHistory = [];
  }
};

window.MapSystem = MapSystem;
