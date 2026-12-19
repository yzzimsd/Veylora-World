/* =====================================
   VEYLORA WORLD
   DORMITORY SYSTEM
   Developer: @yzzimsd
===================================== */

const DormitorySystem = {
  buildings: {
    male: {
      name: "Male Dormitory",
      side: "Left"
    },
    female: {
      name: "Female Dormitory",
      side: "Right"
    }
  },

  rooms: [],

  createRoom(data = {}) {
    const room = {
      id: data.id || crypto.randomUUID(),
      building: data.building || "female",
      roomNumber: data.roomNumber || "101",

      capacity: 4,
      residents: [],

      beds: [
        { id: 1, occupant: null },
        { id: 2, occupant: null },
        { id: 3, occupant: null },
        { id: 4, occupant: null }
      ],

      desks: [
        { id: 1, occupant: null },
        { id: 2, occupant: null },
        { id: 3, occupant: null },
        { id: 4, occupant: null }
      ],

      facilities: [
        "Private Bathroom",
        "Shower",
        "Wardrobe",
        "Study Desks",
        "Charging Outlets",
        "Bedside Shelves",
        "Storage Hooks"
      ],

      visitors: [],
      decorations: [],
      rules: [
        "Respect your roommates.",
        "Keep the room clean.",
        "Avoid excessive noise.",
        "Respect personal belongings.",
        "Ask permission before inviting visitors."
      ]
    };

    this.rooms.push(room);

    return room;
  },

  findRoom(roomId) {
    return this.rooms.find(
      room => room.id === roomId
    ) || null;
  },

  assignResident(roomId, resident) {
    const room = this.findRoom(roomId);

    if (!room || !resident || !resident.id) {
      return false;
    }

    if (room.residents.length >= room.capacity) {
      return false;
    }

    if (room.residents.some(
      item => item.id === resident.id
    )) {
      return false;
    }

    const bed = room.beds.find(
      item => item.occupant === null
    );

    const desk = room.desks.find(
      item => item.occupant === null
    );

    if (!bed || !desk) return false;

    bed.occupant = resident.id;
    desk.occupant = resident.id;

    room.residents.push({
      id: resident.id,
      name: resident.name,
      role: resident.role || "Roommate",
      personality: resident.personality || "Friendly",
      bedId: bed.id,
      deskId: desk.id,
      decor: resident.decor || []
    });

    return true;
  },

  removeResident(roomId, residentId) {
    const room = this.findRoom(roomId);

    if (!room) return false;

    room.residents = room.residents.filter(
      resident => resident.id !== residentId
    );

    room.beds.forEach(bed => {
      if (bed.occupant === residentId) {
        bed.occupant = null;
      }
    });

    room.desks.forEach(desk => {
      if (desk.occupant === residentId) {
        desk.occupant = null;
      }
    });

    return true;
  },

  requestVisit(roomId, visitorId) {
    const room = this.findRoom(roomId);

    if (!room || !visitorId) return false;

    if (!room.visitors.includes(visitorId)) {
      room.visitors.push(visitorId);
    }

    return true;
  },

  removeVisitor(roomId, visitorId) {
    const room = this.findRoom(roomId);

    if (!room) return false;

    room.visitors = room.visitors.filter(
      id => id !== visitorId
    );

    return true;
  },

  addDecoration(roomId, decoration) {
    const room = this.findRoom(roomId);

    if (!room || !decoration) return false;

    room.decorations.push(decoration);

    return true;
  },

  getRoommates(roomId, playerId) {
    const room = this.findRoom(roomId);

    if (!room) return [];

    return room.residents.filter(
      resident => resident.id !== playerId
    );
  },

  getRoomInfo(roomId) {
    return this.findRoom(roomId);
  }
};

window.DormitorySystem = DormitorySystem;
