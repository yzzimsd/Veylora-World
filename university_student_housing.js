class UniversityStudentHousingSystem {
    constructor() {
        this.rooms = {};
        this.applications = {};
        this.transferRequests = {};
        this.maintenanceRequests = {};
    }

    addRoom(data) {
        if (!data || !data.id || !data.building ||
            !data.roomNumber || !Number.isInteger(data.capacity) ||
            data.capacity < 1) {
            return { success: false, message: "Invalid room details." };
        }

        if (this.rooms[data.id]) {
            return { success: false, message: "Room already exists." };
        }

        this.rooms[data.id] = {
            id: data.id,
            building: data.building,
            roomNumber: data.roomNumber,
            capacity: data.capacity,
            residents: [],
            gender: data.gender || "Any",
            status: "Available",
            facilities: data.facilities || [
                "Beds",
                "Desks",
                "Wardrobes",
                "Bathroom",
                "Shower"
            ]
        };

        return { success: true };
    }

    getAvailableRooms(gender = null) {
        return Object.values(this.rooms)
            .filter(room =>
                room.status === "Available" &&
                room.residents.length < room.capacity &&
                (!gender || room.gender === "Any" || room.gender === gender)
            )
            .map(room => ({
                ...room,
                residents: [...room.residents],
                facilities: [...room.facilities]
            }));
    }

    applyForHousing(data) {
        if (!data || !data.id || !data.studentId ||
            !data.preferredRoomId) {
            return { success: false, message: "Complete housing application." };
        }

        if (this.applications[data.id]) {
            return { success: false, message: "Application already exists." };
        }

        const alreadyAssigned = Object.values(this.rooms).some(room =>
            room.residents.includes(data.studentId)
        );

        if (alreadyAssigned) {
            return { success: false, message: "Student already has a room." };
        }

        this.applications[data.id] = {
            id: data.id,
            studentId: data.studentId,
            preferredRoomId: data.preferredRoomId,
            roommatePreferences: data.roommatePreferences || "",
            status: "Pending",
            submittedAt: new Date().toISOString()
        };

        return { success: true };
    }

    reviewApplication(applicationId, staffId, approved) {
        const application = this.applications[applicationId];

        if (!application || !staffId || application.status !== "Pending") {
            return { success: false, message: "Application unavailable." };
        }

        const room = this.rooms[application.preferredRoomId];

        if (approved) {
            if (!room || room.status !== "Available" ||
                room.residents.length >= room.capacity) {
                return { success: false, message: "Room is unavailable." };
            }

            const alreadyAssigned = Object.values(this.rooms).some(item =>
                item.residents.includes(application.studentId)
            );

            if (alreadyAssigned) {
                return { success: false, message: "Student already has a room." };
            }

            room.residents.push(application.studentId);

            if (room.residents.length >= room.capacity) {
                room.status = "Full";
            }

            application.status = "Approved";
        } else {
            application.status = "Rejected";
        }

        application.reviewedBy = staffId;
        application.reviewedAt = new Date().toISOString();

        return { success: true };
    }

    requestRoomTransfer(data) {
        if (!data || !data.id || !data.studentId ||
            !data.targetRoomId || !data.reason) {
            return { success: false, message: "Complete transfer request." };
        }

        if (this.transferRequests[data.id]) {
            return { success: false, message: "Request already exists." };
        }

        const currentRoom = Object.values(this.rooms).find(room =>
            room.residents.includes(data.studentId)
        );

        if (!currentRoom) {
            return { success: false, message: "Student has no assigned room." };
        }

        this.transferRequests[data.id] = {
            id: data.id,
            studentId: data.studentId,
            currentRoomId: currentRoom.id,
            targetRoomId: data.targetRoomId,
            reason: data.reason,
            status: "Pending"
        };

        return { success: true };
    }

    reviewTransfer(requestId, staffId, approved) {
        const request = this.transferRequests[requestId];

        if (!request || !staffId || request.status !== "Pending") {
            return { success: false, message: "Transfer request unavailable." };
        }

        if (approved) {
            const oldRoom = this.rooms[request.currentRoomId];
            const newRoom = this.rooms[request.targetRoomId];

            if (!oldRoom || !newRoom ||
                !oldRoom.residents.includes(request.studentId) ||
                newRoom.residents.length >= newRoom.capacity ||
                newRoom.status !== "Available") {
                return { success: false, message: "Transfer cannot be completed." };
            }

            oldRoom.residents = oldRoom.residents.filter(id =>
                id !== request.studentId
            );

            if (oldRoom.status === "Full") {
                oldRoom.status = "Available";
            }

            newRoom.residents.push(request.studentId);

            if (newRoom.residents.length >= newRoom.capacity) {
                newRoom.status = "Full";
            }
        }

        request.status = approved ? "Approved" : "Rejected";
        request.reviewedBy = staffId;

        return { success: true };
    }

    createMaintenanceRequest(data) {
        if (!data || !data.id || !data.studentId ||
            !data.roomId || !data.description) {
            return { success: false, message: "Complete maintenance request." };
        }

        const room = this.rooms[data.roomId];

        if (!room || !room.residents.includes(data.studentId)) {
            return { success: false, message: "Student is not assigned to this room." };
        }

        if (this.maintenanceRequests[data.id]) {
            return { success: false, message: "Request already exists." };
        }

        this.maintenanceRequests[data.id] = {
            id: data.id,
            studentId: data.studentId,
            roomId: data.roomId,
            description: data.description,
            status: "Submitted",
            submittedAt: new Date().toISOString()
        };

        return { success: true };
    }

    updateMaintenanceRequest(requestId, staffId, status) {
        const request = this.maintenanceRequests[requestId];

        const allowed = [
            "Submitted",
            "In Progress",
            "Completed"
        ];

        if (!request || !staffId || !allowed.includes(status)) {
            return { success: false, message: "Invalid maintenance update." };
        }

        request.status = status;
        request.updatedBy = staffId;

        return { success: true };
    }

    moveOut(studentId) {
        const room = Object.values(this.rooms).find(item =>
            item.residents.includes(studentId)
        );

        if (!room) {
            return { success: false, message: "No room assignment found." };
        }

        room.residents = room.residents.filter(id => id !== studentId);
        room.status = "Available";

        return { success: true, roomId: room.id };
    }

    getStudentRoom(studentId) {
        const room = Object.values(this.rooms).find(item =>
            item.residents.includes(studentId)
        );

        return room ? {
            ...room,
            residents: [...room.residents],
            facilities: [...room.facilities]
        } : null;
    }

    getOccupancy() {
        return Object.values(this.rooms).map(room => ({
            roomId: room.id,
            building: room.building,
            roomNumber: room.roomNumber,
            capacity: room.capacity,
            occupied: room.residents.length,
            availableBeds: room.capacity - room.residents.length
        }));
    }
}

window.UniversityStudentHousingSystem = UniversityStudentHousingSystem;
