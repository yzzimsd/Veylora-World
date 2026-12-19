class InteriorDesignSystem {
    constructor() {
        this.rooms = {};
        this.catalog = {
            furniture: [
                { id: "bed", name: "Modern Bed", price: 2500 },
                { id: "sofa", name: "Pastel Sofa", price: 3200 },
                { id: "desk", name: "Study Desk", price: 1500 },
                { id: "chair", name: "Comfort Chair", price: 900 },
                { id: "wardrobe", name: "Modern Wardrobe", price: 2200 },
                { id: "bookshelf", name: "Bookshelf", price: 1200 },
                { id: "dining_table", name: "Dining Table", price: 1800 },
                { id: "vanity", name: "Vanity Table", price: 2000 }
            ],
            decorations: [
                { id: "plant", name: "Indoor Plant", price: 250 },
                { id: "lamp", name: "Cute Table Lamp", price: 400 },
                { id: "painting", name: "Wall Painting", price: 600 },
                { id: "clock", name: "Wall Clock", price: 350 },
                { id: "rug", name: "Soft Area Rug", price: 700 },
                { id: "curtains", name: "Pastel Curtains", price: 500 },
                { id: "mirror", name: "Full-Length Mirror", price: 850 },
                { id: "photo_frame", name: "Photo Frame", price: 200 }
            ],
            lighting: [
                { id: "warm", name: "Warm Lighting", price: 500 },
                { id: "pink", name: "Pink Lighting", price: 500 },
                { id: "purple", name: "Lavender Lighting", price: 500 },
                { id: "blue", name: "Blue Lighting", price: 500 }
            ]
        };
    }

    createRoom(roomId, ownerId, roomType = "dormitory") {
        if (!roomId || !ownerId) {
            return { success: false, message: "Room and owner are required." };
        }

        if (this.rooms[roomId]) {
            return { success: false, message: "Room already exists." };
        }

        this.rooms[roomId] = {
            roomId,
            ownerId,
            roomType,
            wallColor: "#F3DDE8",
            floorColor: "#D9C4B0",
            lighting: "warm",
            furniture: [],
            decorations: [],
            createdAt: new Date().toISOString()
        };

        return { success: true, room: this.rooms[roomId] };
    }

    getRoom(roomId) {
        return this.rooms[roomId] || null;
    }

    getCatalog(category) {
        return this.catalog[category] || [];
    }

    addFurniture(roomId, ownerId, itemId) {
        const room = this.rooms[roomId];
        const item = this.catalog.furniture.find(entry => entry.id === itemId);

        if (!room || room.ownerId !== ownerId || !item) {
            return { success: false, message: "Unable to add furniture." };
        }

        room.furniture.push({
            ...item,
            instanceId: `${item.id}_${Date.now()}_${room.furniture.length}`
        });

        return { success: true, furniture: room.furniture };
    }

    addDecoration(roomId, ownerId, itemId) {
        const room = this.rooms[roomId];
        const item = this.catalog.decorations.find(entry => entry.id === itemId);

        if (!room || room.ownerId !== ownerId || !item) {
            return { success: false, message: "Unable to add decoration." };
        }

        room.decorations.push({
            ...item,
            instanceId: `${item.id}_${Date.now()}_${room.decorations.length}`
        });

        return { success: true, decorations: room.decorations };
    }

    removeItem(roomId, ownerId, instanceId) {
        const room = this.rooms[roomId];

        if (!room || room.ownerId !== ownerId) {
            return { success: false, message: "Room access denied." };
        }

        const furnitureIndex = room.furniture.findIndex(
            item => item.instanceId === instanceId
        );

        if (furnitureIndex !== -1) {
            room.furniture.splice(furnitureIndex, 1);
            return { success: true };
        }

        const decorationIndex = room.decorations.findIndex(
            item => item.instanceId === instanceId
        );

        if (decorationIndex !== -1) {
            room.decorations.splice(decorationIndex, 1);
            return { success: true };
        }

        return { success: false, message: "Item not found." };
    }

    setWallColor(roomId, ownerId, color) {
        const room = this.rooms[roomId];

        if (!room || room.ownerId !== ownerId) {
            return { success: false, message: "Room access denied." };
        }

        if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
            return { success: false, message: "Invalid color." };
        }

        room.wallColor = color;
        return { success: true, color };
    }

    setFloorColor(roomId, ownerId, color) {
        const room = this.rooms[roomId];

        if (!room || room.ownerId !== ownerId) {
            return { success: false, message: "Room access denied." };
        }

        if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
            return { success: false, message: "Invalid color." };
        }

        room.floorColor = color;
        return { success: true, color };
    }

    setLighting(roomId, ownerId, lightingId) {
        const room = this.rooms[roomId];
        const lighting = this.catalog.lighting.find(
            item => item.id === lightingId
        );

        if (!room || room.ownerId !== ownerId || !lighting) {
            return { success: false, message: "Unable to change lighting." };
        }

        room.lighting = lightingId;
        return { success: true, lighting };
    }

    getRoomDesign(roomId) {
        const room = this.rooms[roomId];

        if (!room) return null;

        return {
            roomId: room.roomId,
            roomType: room.roomType,
            wallColor: room.wallColor,
            floorColor: room.floorColor,
            lighting: room.lighting,
            furniture: [...room.furniture],
            decorations: [...room.decorations]
        };
    }

    resetRoom(roomId, ownerId) {
        const room = this.rooms[roomId];

        if (!room || room.ownerId !== ownerId) {
            return { success: false, message: "Room access denied." };
        }

        room.wallColor = "#F3DDE8";
        room.floorColor = "#D9C4B0";
        room.lighting = "warm";
        room.furniture = [];
        room.decorations = [];

        return { success: true, room };
    }
}

window.InteriorDesignSystem = InteriorDesignSystem;
